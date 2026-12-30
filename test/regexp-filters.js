var assert = require('assert'),
    path = require('path'),
    dir = require('..'),
    fixtures = path.join(__dirname, 'fixtures');

['readFiles', 'readFilesStream'].forEach(function(method) {
    describe(method + ' with global regexp filters', function() {
        function read(root, options, complete) {
            dir[method](path.join(fixtures, root), options, function(err, data, next) {
                if (err) return complete(err);
                if (method === 'readFilesStream') {
                    data.on('error', complete);
                    data.on('end', next);
                    data.resume();
                } else next();
            }, complete);
        }

        function check(root, options, expected, done) {
            read(root, options, function(err, files) {
                if (err) return done(err);
                assert.deepEqual(files.map(function(file) {
                    return path.basename(file);
                }).sort(), expected);
                done();
            });
        }

        it('matches every matching file', function(done) {
            check('testdir', { match: /^file/g },
                ['file1.txt', 'file2.text', 'file3.txt', 'file4.text'], done);
        });

        it('excludes every matching file', function(done) {
            check('testdir', { exclude: /^file/g }, [], done);
        });

        it('matches every matching directory', function(done) {
            check('testdir2', { matchDir: /^.*files$/g },
                ['file2.text', 'file3.txt', 'file4.text'], done);
        });

        it('excludes every matching directory', function(done) {
            check('testdir2', { excludeDir: /^.*files$/g }, ['file1.txt'], done);
        });

        it('preserves a reused regexp and ignores its initial lastIndex', function(done) {
            var pattern = /^file/g;
            pattern.lastIndex = 4;
            var options = { match: pattern, recursive: false };
            read('testdir', options, function(err, files) {
                if (err) return done(err);
                assert.equal(files.length, 2);
                assert.equal(pattern.lastIndex, 4);
                read('testdir', options, function(err, again) {
                    if (err) return done(err);
                    assert.deepEqual(again, files);
                    assert.equal(pattern.lastIndex, 4);
                    done();
                });
            });
        });
    });
});

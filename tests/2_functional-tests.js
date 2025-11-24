const chai = require('chai');
const chaiHttp = require('chai-http');

const assert = chai.assert;
const expect = chai.expect; // added in for testing [TZ]

const server = require('../server');

chai.use(chaiHttp);

suite('Functional Tests', function() {
	// Create an array of ids for created issues so that they may be used in later tests needing an id
	let idArray = [];

	// Create issue tests ----------------------------------------------------------------------------------------------------
  	suite('Create issue tests', function () {
		// Create an issue with every field: POST request to /api/issues/{project}
		// {"assigned_to":"at","status_text":"st","open":true,"_id":"69224384e3271c00131e3c84","issue_title":"tit",
		// "issue_text":"txt","created_by":"cb","created_on":"2025-11-22T23:13:08.007Z","updated_on":"2025-11-22T23:13:08.007Z"}
		test('Create an issue with every field: POST request to /api/issues/functest', function (done) {
			chai
				.request(server)
				.keepOpen()
				.post('/api/issues/functest')
				.send({
					issue_title: 'Full issue',
					issue_text: 'My full issue with all fields provided',
					created_by: 'functional test suite',
					assigned_to: 'diagnostics',
					status_text: 'For testing only' 
				})
				.end(function (err, res) {
				assert.equal(res.status, 200);
				//expect(res.body).to.have.property('issue_title').equal('Full issue');
				assert.equal(res.body.issue_title, 'Full issue');
				assert.equal(res.body.issue_text, 'My full issue with all fields provided');
				assert.equal(res.body.created_by, 'functional test suite');
				assert.equal(res.body.assigned_to, 'diagnostics');
				assert.equal(res.body.status_text, 'For testing only');
				idArray.push(res.body._id);		// Store id for later tests
				done();
			});
		});

		// Create an issue with only required fields: POST request to /api/issues/{project}
		// {"assigned_to":"","status_text":"","open":true,"_id":"692243afe3271c00131e3c86","issue_title":"tit2",
		// "issue_text":"txt2","created_by":"cb2","created_on":"2025-11-22T23:13:51.775Z","updated_on":"2025-11-22T23:13:51.775Z"}
		test('Create an issue with only required fields: POST request to /api/issues/functest', function (done) {
			chai
				.request(server)
				.keepOpen()
				.post('/api/issues/functest')
				.send({
					issue_title: 'Issue with only required fields',
					issue_text: 'My issue with title, text and creator',
					created_by: 'functional test suite'
				})
				.end(function (err, res) {
				assert.equal(res.status, 200);
				assert.equal(res.body.issue_title, 'Issue with only required fields');
				assert.equal(res.body.issue_text, 'My issue with title, text and creator');
				assert.equal(res.body.created_by, 'functional test suite');
				assert.equal(res.body.assigned_to, '');
				assert.equal(res.body.status_text, '');
				idArray.push(res.body._id);		// Store id for later tests
				done();
			});
		});

		// Create an issue with missing required fields: POST request to /api/issues/{project}
		// Leave out mandatory fields issue_text and created_by
		test('Create an issue with missing required fields: POST request to /api/issues/functest', function (done) {
			chai
				.request(server)
				.keepOpen()
				.post('/api/issues/functest')
				.send({
					issue_title: 'Issue with missing required fields',
				})
				.end(function (err, res) {
				assert.equal(res.status, 200);
				assert.equal(res.body.error, 'required field(s) missing');
				done();
			});
		});
    });

	// View issues tests -----------------------------------------------------------------------------------------------
    suite('View issues tests', function () {
		// View issues on a project: GET request to /api/issues/{project}
		test('View issues on a project: GET request to /api/issues/functest', function (done) {
			chai
				.request(server)
				.keepOpen()
				.get('/api/issues/functest')
				.end(function (err, res) {
				assert.equal(res.status, 200);
				assert.isArray(res.body);
				done();
			});
		});

		// View issues on a project with one filter: GET request to /api/issues/{project}
		// Filter: created_by
		test('View issues on a project with one filter: GET request to /api/issues/functest?created_by=functional+test+suite', function (done) {
			chai
				.request(server)
				.keepOpen()
				.get('/api/issues/functest?created_by=functional+test+suite')
				.end(function (err, res) {
				assert.equal(res.status, 200);
				assert.isArray(res.body);
				// make sure each array object is valid for the filter
				if (res.body.length > 0) {
					res.body.forEach(obj => {
						expect(obj).to.have.property('created_by').that.equals('functional test suite');
					});
				}
				done();
			});
		});

		// View issues on a project with multiple filters: GET request to /api/issues/{project}
		// Filters: assigned_to, open
		test('View issues on a project with multiple filters: GET request to /api/issues/functest?open=true&assigned_to=diagnostics', function (done) {
			chai
				.request(server)
				.keepOpen()
				.get('/api/issues/functest?open=true&assigned_to=diagnostics')
				.end(function (err, res) {
				assert.equal(res.status, 200);
				assert.isArray(res.body);
				// make sure each array object is valid for the filter
				if (res.body.length > 0) {
					res.body.forEach(obj => {
						expect(obj).to.have.property('open').that.equals(true);
						expect(obj).to.have.property('assigned_to').that.equals('diagnostics');
					});
				}
				done();
			});
		});
    });

	// Update issues tests ----------------------------------------------------------------------------------------
	// Use idArray for id values in these tests
    suite('Update issues tests', function () {
		// Update one field on an issue: PUT request to /api/issues/{project}
		// assigned_to
		test('Update one field on an issue: PUT request to /api/issues/functest', function (done) {
			chai
				.request(server)
				.keepOpen()
				.put('/api/issues/functest')
				.send({
					_id: idArray[0],
					assigned_to: 'Diagnostics Team 1',
				})
				.end(function (err, res) {
				assert.equal(res.status, 200);
				//console.log(res.body);
				assert.equal(res.body.result, 'successfully updated');
				assert.equal(res.body._id, idArray[0]);
				done();
			});
		});

		// Update multiple fields on an issue: PUT request to /api/issues/{project}
		// status_text, open
		test('Update multiple fields on an issue: PUT request to /api/issues/functest', function (done) {
			chai
				.request(server)
				.keepOpen()
				.put('/api/issues/functest')
				.send({
					_id: idArray[1],
					status_text: 'This issue has been resolved',
					open: false
				})
				.end(function (err, res) {
				assert.equal(res.status, 200);
				//console.log(res.body);
				assert.equal(res.body.result, 'successfully updated');
				assert.equal(res.body._id, idArray[1]);
				done();
			});
		});

		// Update an issue with missing _id: PUT request to /api/issues/{project}
		// attempt to update assigned_to and issue_title without _id
		test('Update an issue with missing _id: PUT request to /api/issues/functest', function (done) {
			chai
				.request(server)
				.keepOpen()
				.put('/api/issues/functest')
				.send({
					assigned_to: 'Anyone',
					issue_title: 'The issue with no id'
				})
				.end(function (err, res) {
					//console.log(res.body);
				assert.equal(res.status, 200);
				assert.equal(res.body.error, 'missing _id');
				done();
			});
		});

		// Update an issue with no fields to update: PUT request to /api/issues/{project}
		test('Update an issue with no fields to update: PUT request to /api/issues/functest', function (done) {
			chai
				.request(server)
				.keepOpen()
				.put('/api/issues/functest')
				.send({
					_id: idArray[0]
				})
				.end(function (err, res) {
				assert.equal(res.status, 200);
				//console.log(res.body);
				assert.equal(res.body.error, 'no update field(s) sent');
				assert.equal(res.body._id, idArray[0]);
				done();
			});
		});

		// Update an issue with an invalid _id: PUT request to /api/issues/{project}
		// invalid id, plus add issue_title, assigned_to
		test('Update an issue with an invalid _id: PUT request to /api/issues/functest', function (done) {
			chai
				.request(server)
				.keepOpen()
				.put('/api/issues/functest')
				.send({
					_id: '6924192be3271c0013ffffff',
					issue_title: 'This issue is for an invalid id', 
					assigned_to: 'Nobody'
				})
				.end(function (err, res) {
				assert.equal(res.status, 200);
				//console.log(res.body);
				assert.equal(res.body.error, 'could not update');
				assert.equal(res.body._id, '6924192be3271c0013ffffff');
				done();
			});
		});

    });

	// Delete issues tests ------------------------------------------------------------------------------------------
    suite('Delete issues tests', function () {
		// Delete an issue: DELETE request to /api/issues/{project}
		// delete id = idArray[1]
		test('Delete an issue: DELETE request to /api/issues/functest', function (done) {
			chai
				.request(server)
				.keepOpen()
				.delete('/api/issues/functest')
				.send({
					_id: idArray[1]
				})
				.end(function (err, res) {
				assert.equal(res.status, 200);
				//console.log(res.body);
				assert.equal(res.body.result, 'successfully deleted');
				assert.equal(res.body._id, idArray[1]);
				done();
			});
		});



		// Delete an issue with an invalid _id: DELETE request to /api/issues/{project}
		test('Delete an issue with an invalid _id: DELETE request to /api/issues/functest', function (done) {
			chai
				.request(server)
				.keepOpen()
				.delete('/api/issues/functest')
				.send({
					_id: '6924192be3271c0013ffffff',
				})
				.end(function (err, res) {
				assert.equal(res.status, 200);
				//console.log(res.body);
				assert.equal(res.body.error, 'could not delete');
				assert.equal(res.body._id, '6924192be3271c0013ffffff');
				done();
			});
		});

		// Delete an issue with missing _id: DELETE request to /api/issues/{project}
		test('Delete an issue with an missing _id: DELETE request to /api/issues/functest', function (done) {
			chai
				.request(server)
				.keepOpen()
				.delete('/api/issues/functest')
				.send({})	// missing _id
				.end(function (err, res) {
				assert.equal(res.status, 200);
				//console.log(res.body);
				assert.equal(res.body.error, 'missing _id');
				done();
			});
		});
    
    });

});

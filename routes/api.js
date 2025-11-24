'use strict';
const Issue = require('../models/issue.js');

module.exports = function (app) {

  app.route('/api/issues/:project')
  
    .get(function (req, res){
      let project = req.params.project;
      //console.log('GET params pqb:', req.params, req.query, req.body);
      /*
      GET params: { project: 'apitest' } {} // Note: no project issues to return yet - will return array of objects
      */
      // If req.query is not empty, then filtering has been applied
      //console.log('REQ QUERY IS:',req.query,Object.keys(req.query).length);
      if (Object.keys(req.query).length !== 0) {
        getFilteredIssues(project, req.query, (err, filteredIssueArray) => {
          if (err) {
            console.error('Error fetching filtered issues:', err);
            let responseJSON = {
              "error":"could not fetch filtered issues"
            };
            return res.json(responseJSON);
          } else if (filteredIssueArray) {
            //console.log('filteredIssueArray:', filteredIssueArray);
            // Need to copy the returned array of objects from mongodb into the json structure: 
            // ie remove project, change createdAt to created_on, change updatedAt to updated_on
            let responseJSON = convertIssuesToJson(filteredIssueArray);
            return res.json(responseJSON);
          } else {
            console.log('filtered issue array is null');
          }
        });
      } else {     // No filters, retrieve all issues
        getIssues(project, (err, issueArray) => {
          if (err) {
            console.error('Error fetching issues:', err);
            let responseJSON = {
              "error":"could not fetch issues"
            };
            return res.json(responseJSON);
          } else if (issueArray) {
            //console.log('issueArray:', issueArray);
            // Need to copy the returned array of objects from mongodb into the json structure: 
            // ie remove project, change createdAt to created_on, change updatedAt to updated_on
            let responseJSON = convertIssuesToJson(issueArray);
            return res.json(responseJSON);
          } else {
            console.log('issueArray is null');
          }
        });
      }
    })
    
    .post(function (req, res){
      let project = req.params.project;
      //console.log('POST params:', req.params, req.body);
      /*
      POST params: { project: 'apitest' } {
        issue_title: 'title1',
        issue_text: 'hello',
        created_by: 'Toni',
        assigned_to: 'Kikio',
        status_text: 'Initiated'
      } */
      // Check for required fields: issue_title, issue_text, created_by. Return error if not present.
      if (req.body.issue_title && req.body.issue_text && req.body.created_by) {
        // Add new issue to database
        addIssue(project, req.body, (err, issueRecord) => {
          if (err) {
            console.error('Error finding issue:', err);
          } else if (issueRecord) {
            //console.log('Added new record:', issueRecord);
            //console.log('***************** issue record:');
            //console.log(issueRecord);
            //console.log('*****************');
            /*
              Response to api/issues
                {"assigned_to":"","status_text":"","open":true,"_id":"69212e25e3271c00131e3c72","issue_title":"Issue #1",
                "issue_text":"sfva","created_by":"dvd","created_on":"2025-11-22T03:29:41.224Z","updated_on":"2025-11-22T03:29:41.224Z"}
            */
            let responseJSON = {
              "assigned_to": issueRecord.assigned_to,
              "status_text": issueRecord.status_text,
              "open": issueRecord.open,
              "_id": issueRecord._id,
              "issue_title": issueRecord.issue_title,
              "issue_text": issueRecord.issue_text,
              "created_by": issueRecord.created_by,
              "created_on": issueRecord.createdAt,
              "updated_on": issueRecord.updatedAt
            }
            //if (issueRecord.status_text==='') console.log("empty string");
            //console.log('json:',responseJSON);
            return res.json(responseJSON);
          } else {
            //console.log('issueRecord is null');
          }
        });
      } else {
        // Error - one or more required fields missing
        return res.json({ error: 'required field(s) missing' });
      }
    })
    
    .put(function (req, res){
      let project = req.params.project;
      console.log('PUT params:', req.params, req.body);
      /*
      PUT params: { project: 'apitest' } {
        _id: '22',
        issue_title: 'title 3',
        issue_text: '',
        created_by: '',
        assigned_to: '',
        status_text: ''
      }
      */
      updateIssue(req.body, (err, issueRecord) => { // Don't need project as _id values are unique
        if (err) {
          /*
            Error response to api/issues
              {"error":"could not update","_id":"69212e25e3271c00131e3c72"}
          */
          //console.error('Error updating issue:', err);
          let responseJSON = {
            "error":"could not update",
            "_id": req.body._id
			    };
          console.log(responseJSON);
          return res.json(responseJSON);
        } else if (issueRecord) {
          console.log('Updated record:', issueRecord);
          // If no update fields were provided, send an error json
          if (Object.keys(req.body).length === 1 && req.body._id) { // only _id
            let responseJSON = { 
              "error": 'no update field(s) sent', 
              '_id': req.body._id 
            };
            console.log(responseJSON);
            return res.json(responseJSON);
          } else {
            /*
              Success response to api/issues
                {"result":"successfully updated","_id":"69212e25e3271c00131e3c72"}
            */
            let responseJSON = {
              "result":"successfully updated",
              "_id": req.body._id
            }
            console.log(responseJSON);
            return res.json(responseJSON);
          }
          
        } else {
          //console.log('issueRecord is null');
          // Not sure why, but fcc tests for id without other fields are directed to here
          // -> check to see if no params other than _id have been passed
          if (Object.keys(req.body).length === 1) {
            if (req.body._id) {
              let responseJSON = { error: 'no update field(s) sent', '_id': req.body._id };
              console.log(responseJSON);
              return res.json(responseJSON);
            }
          } else {  // at least one param has been passed
            if (req.body._id) {
              let responseJSON = { error: 'could not update', '_id': req.body._id };
              console.log(responseJSON);
              return res.json(responseJSON);
            } else {
              let responseJSON = {error: 'missing _id'};
              console.log(responseJSON);
              return res.json(responseJSON);
            }
          }

        }
      });
    })
    
    .delete(function (req, res){
      let project = req.params.project;
      //console.log('DELETE params:', req.params, req.body);
      /*
      DELETE params: { project: 'apitest' } { _id: '22' }
      */
      deleteIssue(req.body, (err, issueRecord) => {  // Don't need project as _id values are unique
        if (err) {
          /*
            Error response to api/issues
              {"error":"could not delete","_id":"69210fb6e3271c00131e3c51"}
          */
          //console.error('Error deleting issue:', err);
          let responseJSON = {
            "error":"could not delete",
            "_id": req.body._id
			    };
          return res.json(responseJSON);
        } else if (issueRecord) {
          //console.log('Updated record:', issueRecord);
          /*
            Success response to api/issues
              {"result":"successfully deleted","_id":"69212e25e3271c00131e3c72"}
          */
			    let responseJSON = {
            "result":"successfully deleted",
            "_id": req.body._id
			    }
          //console.log(responseJSON);
          return res.json(responseJSON);
        } else {
          //console.log('issueRecord is null');
          if (req.body._id) {
            let responseJSON = {error:'could not delete', _id: req.body._id};
            //console.log(responseJSON);
            return res.json(responseJSON);
          } else {
            let responseJSON = {error:'missing _id'};
            //console.log(responseJSON);
            return res.json(responseJSON);
          }
          
        }
      });
    });
};
//
// Functions -------------------------------------------------------------------
// Add a new issue to database and return db record
// -> Make sure the required fields are present: issue_title, issue_text, created_by

function addIssue(project, issue, callback) {
  //console.log('Adding new issue ...');
  // Create model instance (record to store)
  //console.log('-> creating issue model instance');
  let newIssueRecord = new Issue({
    "project": project,
    "issue_title": issue.issue_title,
    "issue_text": issue.issue_text,
    "created_by": issue.created_by,
    "assigned_to": issue.assigned_to,
    "open": issue.open,
    "status_text": issue.status_text
  });
  //console.log('-> saving new issue record');
  // Save record and process any errors
  newIssueRecord.save(function(err, newIssueRecord) {
    if (err) {
      console.error(err);
      return
    }
    //console.log('-> new issue record saved:',newIssueRecord);
    callback(null, newIssueRecord);
  }); 
};
// -----------------------------------------------------------
// Update an existing issue in database and return db record
function updateIssue(issue, callback) {
  //console.log('Updating issue ...');
  // Note: need to conditionally update dependent upon fields submitted
  // issue_title, issue_text, created_by, assigned_to, status_text
  const updates = {};
  if (issue.issue_title) {
    //console.log('-> add issue_title to update:',issue.issue_title);
    updates.issue_title = issue.issue_title;
  }
  if (issue.issue_text) {
    //console.log('-> add issue_text to update:',issue.issue_text);
    updates.issue_text = issue.issue_text;
  }
  if (issue.created_by) {
    //console.log('-> add created_by to update:',issue.created_by);
    updates.created_by = issue.created_by;
  }
    if (issue.assigned_to) {
    //console.log('-> add assigned_to to update:',issue.assigned_to);
    updates.assigned_to = issue.assigned_to;
  }
    if (issue.open) {
    //console.log('-> add open to update:',issue.open);
    updates.open = issue.open;
  }
    if (issue.status_text) {
    //console.log('-> add status_text to update:',issue.status_text);
    updates.status_text = issue.status_text;
  }
  //console.log('** calling Issue.findByIdAndUpdate')
  Issue.findByIdAndUpdate(
    issue._id,                          // Id of issue document
    { $set: updates },                         
    { new: true },                      // Return the updated document
    function(err, updatedIssueRecord) {
     // console.log('** inside callback')
      //console.log('** err:', err);
      //console.log('** updatedIssueRecord:', updatedIssueRecord);

      
      if (err) {
        console.log('-> error updating issue record');
        return callback(err);
      }
      //console.log('-> returning updated issue record');
      callback(null, updatedIssueRecord);
    }
  ); 
};
// -----------------------------------------------------------
// Delete an existing issue in database and return db record
function deleteIssue(issue, callback) {
  //console.log('Deleting issue ...');
  Issue.findByIdAndDelete(
    issue._id,                          // Id of issue document
    function(err, deletedIssueRecord) {
      if (err) {
        console.log('-> error deleting issue record');
        return callback(err);
      }
      //console.log('-> returning deleted issue record');
      callback(null, deletedIssueRecord);
    }
  ); 
};
// -----------------------------------------------------------
// Get all issues for path (array of objects) - this function is no longer required
function getIssues(project, callback) {
  //console.log('Getting all issues ...');
  Issue.find(
    { project: project },                        // Return all documents for project
    function(err, issueArray) {
      if (err) {
        console.log('-> error retrieving issue array');
        return callback(err);
      }
      //console.log('-> returning all issues');
      callback(null, issueArray);
    }
  ); 
};
//-------------------------------------------------------------
// Get filtered issues
function getFilteredIssues(project, filters, callback) {
  //console.log('Getting all filtered issues ...');
  //console.log('**getFilteredIssues: filters:',filters);
  Issue.find(
    {project: project, ...filters},                        // Return filtered documents for project
    function(err, filteredIssueArray) {
      if (err) {
        //console.log('-> error retrieving filtered issue array');
        return callback(err);
      }
      //console.log('-> returning all filtered issues');
      //console.log(filteredIssueArray);
      callback(null, filteredIssueArray);
    }
  ); 
};
// ---------------------------------------------------------
// Convert mongodb array of issues to required json format
// {"assigned_to":"1","status_text":"","open":true,"_id":"6922fc2a84d9223828cebcb8","issue_title":"1","issue_text":"1",
// "created_by":"1","created_on":"2025-11-23T12:20:58.209Z","updated_on":"2025-11-23T12:20:58.209Z"}
function convertIssuesToJson(mongoData) {
  const transformedData = mongoData.map(item => {
    // Destructure "item" to pick the required keys for json return
    const { assigned_to, status_text, open, _id, issue_title, issue_text, created_by, createdAt, updatedAt } = item; 
    return {
      assigned_to: assigned_to,
      status_text: status_text,
      open: open,
      _id: _id,
      issue_title: issue_title,
      issue_text: issue_text,
      created_by: created_by,
      created_on: createdAt,
      updated_on: updatedAt
    };
  });
  return transformedData;
};

# CIS 3339 Homework 1 — Student Management System

A Vue 3 Composition API client uses Vue Router and Pinia to manage students, courses, and enrollments. Express serves the production client and REST API from one local port. The official MongoDB driver stores all records in a local MongoDB Community Edition database.

## Apply the ZIP

The ZIP contains a complete runnable project and can be extracted into a new folder. Open the folder containing this README, the root package.json, backend, and vue-project in VS Code. This keeps any original homework files available for comparison. Alternatively, merge the archive contents into the homework folder containing backend and vue-project and replace matching files. The old frontend and backend/students.json are starter references. The completed app uses vue-project and a fresh MongoDB database. To ensure a clean install after merging, clear generated node_modules folders in the root, backend and vue-project before installing.

## Windows setup

Install Node.js 22.12 or newer (with npm) and MongoDB Community Server. During MongoDB installation select the option to run MongoDB as a Windows service. In PowerShell check its status:

    Get-Service MongoDB

If stopped, open PowerShell as administrator and run:

    Start-Service MongoDB

The included root .env configures the application:

    MONGODB_URI=mongodb://127.0.0.1:27017/cis3339_homework1
    PORT=3000

MongoDB initializes collections and unique indexes on application startup. No manual database setup, seed, JSON import, or credentials are required. The original JSON test records are separate from MongoDB.

## Install, build, and run

In a terminal at the project root, run:

    npm install
    npm run build
    npm start

On Windows PowerShell use npm.cmd in place of npm if needed. If this terminal cannot find Node after installation, restart VS Code or, for the standard Windows install, run:

    $env:Path = "$env:ProgramFiles\nodejs;$env:Path"

Open http://localhost:3000/ and leave the server running. Ctrl+C stops it. Run npm start again to reopen the same data. Rebuild after changing frontend source. To develop with hot reload, run npm run dev in a second terminal at the root while Express is running. The development server proxies /api to port 3000.

## Verify the assignment

1. Add John (1001, 555-1234, 77001) and Jane (1002, 555-5678, 77002). Search for John by name. Try a duplicate student ID and a blank field.
2. Add CIS 3339 (Enterprise Applications Development) and CIS 3368 (Advanced Object-Oriented Programming). Confirm both appear. Try a duplicate course ID.
3. Enroll both students in CIS 3339. Attempt a duplicate enrollment. Select CIS 3339 under Course roster and verify both students appear.
4. Stop and restart Express. Refresh the Enrollments page directly, then view the roster again. Saved records should remain. MongoDB Compass can inspect students, courses, and enrollments at the included connection string.
5. Delete John from the student search results. Check that only Jane remains in the roster. Delete CIS 3339 and recreate the same ID. Its roster should be empty.
6. Open /courses and /enrollments directly in the production browser and refresh each page.
7. For submission, commit the source, root package-lock.json and real .env. Check git ls-files .env returns .env and git ls-files "*node_modules/*" returns no files. Push to your accessible GitHub repository and submit its URL.

## Code map

- backend/server.js validates inputs, creates indexes, handles API requests and serves built files. Unique indexes reject duplicate student and course IDs and duplicate student/course pairs. The single local server orders writes and deletes associated enrollments before removing a student or course.
- vue-project/src/Views contains each page. Student search matches full names without case sensitivity and returns every matching student. Deletion uses a unique ID.
- vue-project/src/stores/records.js holds shared course and student lists and the API request helper.
- vue-project/src/components contains reusable status feedback and the student table.
- vue-project/src/router/index.js maps /, /courses, and /enrollments to Vue pages.


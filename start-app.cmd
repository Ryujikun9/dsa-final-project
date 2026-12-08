@echo off
rem Double-click this file (or run it from any terminal) to start the whole app.
rem It opens two windows: the backend and the frontend. Close them to stop the app.
start "SINAG backend" cmd /k ""%~dp0scripts\backend.cmd""
start "SINAG frontend" cmd /k ""%~dp0scripts\frontend.cmd""
echo.
echo  Starting the backend and the frontend in two new windows.
echo  When the backend says "Started DrrmApplication", open http://localhost:5173
echo.

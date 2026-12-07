@echo off
title Dr. Mohamed Bassem Dental Clinic - Local Server
set "PATH=C:\Users\h p\.gemini\antigravity\scratch\.tools\node-v22.14.0-win-x64;%PATH%"
cd /d "C:\Users\h p\.gemini\antigravity\scratch\dr-mohamed-bassem-clinic"
echo Starting Dr. Mohamed Bassem Dental Clinic on http://localhost:5173 ...
start "" http://localhost:5173
npm.cmd run dev -- --port 5173
pause

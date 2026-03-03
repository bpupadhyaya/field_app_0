@echo off
setlocal
set BASE_DIR=%~dp0
set MAVEN_VERSION=3.9.9
set MAVEN_DIR=%BASE_DIR%\.mvn\apache-maven-%MAVEN_VERSION%
set MAVEN_BIN=%MAVEN_DIR%\bin\mvn.cmd

if not exist "%MAVEN_BIN%" (
  echo Please run this project on Unix-like shell for auto-bootstrap or install Maven 3.9.9+ manually.
  exit /b 1
)

"%MAVEN_BIN%" %*

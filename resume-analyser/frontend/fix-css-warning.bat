@echo off
echo ====================================
echo Fixing CSS @tailwind Warning
echo ====================================
echo.

echo Creating .vscode folder...
if not exist ..\.vscode mkdir ..\.vscode

echo Creating VS Code settings...
(
echo {
echo   "css.validate": false,
echo   "scss.validate": false,
echo   "less.validate": false,
echo   "files.associations": {
echo     "*.css": "tailwindcss"
echo   },
echo   "editor.quickSuggestions": {
echo     "strings": true
echo   },
echo   "tailwindCSS.includeLanguages": {
echo     "javascript": "javascript",
echo     "html": "html",
echo     "typescript": "typescript",
echo     "javascriptreact": "javascriptreact",
echo     "typescriptreact": "typescriptreact"
echo   },
echo   "tailwindCSS.emmetCompletions": true,
echo   "tailwindCSS.classAttributes": [
echo     "class",
echo     "className",
echo     "ngClass"
echo   ]
echo }
) > ..\.vscode\settings.json

echo.
echo ====================================
echo Fixed! Restart VS Code to apply changes
echo ====================================
echo.

echo Press any key to restart VS Code...
pause
code ..\
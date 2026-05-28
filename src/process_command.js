function processCommand(TerminalScreen, CommandLine, event) {
    try {
        var commandOrginal = String(event.value); 

        var parts = commandOrginal.trim().split(/\s+/);
        var mainCommand = parts[0] ? parts[0].toLowerCase() : "";
        
        var commandArgsString = commandOrginal.trim().substring(mainCommand.length).trim();
        
        var output = ""; 
        var currentScreenText = TerminalScreen.value; 

        if (mainCommand !== "") {
            
            if (mainCommand === "help") {
                output = "Available commands:\n";
                for (var cmd in commands) {
                    output += "  " + cmd + "  - " + commands[cmd] + "\n";
                }
            }
            else if (mainCommand === "pwd") {
                output = currentPath;
            }
            else if (mainCommand === "clear") {
                TerminalScreen.value = "";
            }
            else if (mainCommand === "ls") {
                var targetInput = commandArgsString || ".";
                var targetPath = resolve_path(currentPath, targetInput);
                var inside = read_path(targetPath);
                
                if (inside && typeof inside === "object") {
                    output = "Contents of " + targetPath + ":\n";
                    var hasItems = false;
                    for (var item in inside) {
                        output += "  " + item + "\n";
                        hasItems = true;
                    }
                    if (!hasItems) output = "";
                } else {
                    output = 'ls: cannot access ' + targetInput + ': No such file or directory';
                }
            }
            else if (mainCommand === "cd") {
                var targetInput = commandArgsString || "/";
                var targetPath = resolve_path(currentPath, targetInput);
                var inside = read_path(targetPath);
                
                if (inside && typeof inside === "object") {
                    currentPath = targetPath;
                } else {
                    output = 'cd: ' + targetInput + ': No such file or directory';
                }
            }
            else if (mainCommand === "touch") {
                var filename = commandArgsString;
                if (filename) {
                    var targetPath = resolve_path(currentPath, filename);
                    if (read_path(targetPath) !== false) {
                        output = "touch: cannot create file '" + filename + "': File already exists";
                    }else {
                        var pathExists = add_to_path(targetPath, ""); 
                        if (!pathExists) {
                            output = "touch: cannot create file '" + filename + "': No such file or directory";
                        }
                    }
                } else {
                    output = "touch: missing file operand";
                }
            }
            else if (mainCommand === "mkdir") {
                var dirname = commandArgsString;
                if (dirname) {
                    var targetPath = resolve_path(currentPath, dirname);
                    if (read_path(targetPath) !== false) {
                        output = "mkdir: cannot create directory '" + dirname + "': File already exists";
                    } else {
                        var pathExists = add_to_path(targetPath, {}); 
                        if (!pathExists) {
                            output = "mkdir: cannot create directory '" + dirname + "': No such file or directory";
                        }
                    }
                } else {
                    output = "mkdir: missing directory operand";
                }
            }
            else if (mainCommand === "cat") {
                var filename = commandArgsString;
                if (filename) {
                    var targetPath = resolve_path(currentPath, filename);
                    var fileContent = read_path(targetPath);
                    if (fileContent !== false && typeof fileContent === "string") {
                        output = fileContent;
                    } else {
                        output = "cat: " + filename + ": No such file or directory";
                    }
                } else {
                    output = "cat: missing file operand";
                }
            }
            else if (mainCommand === "echo") {
                var redirectIndex = parts.indexOf('>');
                if (redirectIndex !== -1) {
                    var textParts = parts.slice(1, redirectIndex);
                    var textToEcho = textParts.join(" ");
                    var filename = parts[redirectIndex + 1];
                    
                    if (filename) {
                        var targetPath = resolve_path(currentPath, filename);
                        var pathExists = add_to_path(targetPath, textToEcho, false); 
                        if (!pathExists) {
                            output = "echo: cannot create file '" + filename + "': No such file or directory";
                        }
                    } else {
                        output = "echo: syntax error near unexpected token 'newline'";
                    }
                } else {
                    output = parts.slice(1).join(" ");
                }
            }
            else if (mainCommand === "rm") {
                var filename = commandArgsString;
                if (filename) {
                    var targetPath = resolve_path(currentPath, filename);
                    var item = read_path(targetPath);
                    
                    if (item && typeof item === "object") {
                        output = "rm: cannot remove '" + filename + "': Is a directory";
                    } else if (item === false) {
                        output = "rm: cannot remove '" + filename + "': No such file";
                    } else {
                        remove_from_path(targetPath);
                    }
                } else {
                    output = "rm: missing file operand";
                }
            }
            else if (mainCommand === "rmdir") {
                var dirname = commandArgsString;
                if (dirname) {
                    var targetPath = resolve_path(currentPath, dirname);
                    var item = read_path(targetPath);
                    
                    if (item && typeof item === "string") {
                        output = "rmdir: failed to remove '" + dirname + "': Not a directory";
                    } else if (item === false) {
                        output = "rmdir: failed to remove '" + dirname + "': No such directory";
                    } else {
                        if (JSON.stringify(item) !== "{}") {
                            output = "rmdir: failed to remove '" + dirname + "': Directory not empty";
                        } else {
                            remove_from_path(targetPath);
                        }
                    }
                } else {
                    output = "rmdir: missing directory operand";
                }
            }
            else if (mainCommand === "whoami") { output = "pdf_user"; }
            else if (mainCommand === "uname") { output = "Linux.pdf v" + VERSION; }
            else if (mainCommand === "cp") {
                if (parts.length >= 3) {
                    var sourcePath = resolve_path(currentPath, parts[1]);
                    var destPath = resolve_path(currentPath, parts[2]);
                    var sourceContent = read_path(sourcePath);
                    var destContent = read_path(destPath);
                    if (destContent !== false && typeof destContent === "object") {
                        destPath += "/" + parts[1].split("/").pop(); // Name of the file being copied
                    }

                    if (sourceContent !== false && typeof sourceContent === "string") {
                        add_to_path(destPath, sourceContent);
                    } else {
                        output = "cp: cannot stat '" + parts[1] + "': No such file or directory";
                    }
                } else { output = "cp: missing file operand"; }
            }
            else if (mainCommand === "mv") {
                if (parts.length >= 3) {
                    var sourcePath = resolve_path(currentPath, parts[1]);
                    var destPath = resolve_path(currentPath, parts[2]);
                    var sourceContent = read_path(sourcePath);
                    var destContent = read_path(destPath);
                    if (destContent !== false && typeof destContent === "object") {
                        destPath += "/" + parts[1].split("/").pop(); // Name of the file being moved
                    }

                    if (sourceContent !== false && typeof sourceContent === "string") {
                        if (add_to_path(destPath, sourceContent)) {
                            remove_from_path(sourcePath);
                        }
                    } else {
                        output = "mv: cannot stat '" + parts[1] + "': No such file or directory";
                    }
                } else { output = "mv: missing file operand"; }
            }
            else if (mainCommand === "head") {
                var filename = commandArgsString;
                if (filename) {
                    var targetPath = resolve_path(currentPath, filename);
                    var fileContent = read_path(targetPath);
                    if (fileContent !== false && typeof fileContent === "string") {
                        output = fileContent.split("\n").slice(0, 10).join("\n");
                    } else { output = "head: " + filename + ": No such file or directory"; }
                } else { output = "head: missing file operand"; }
            }
            else if (mainCommand === "tail") {
                var filename = commandArgsString;
                if (filename) {
                    var targetPath = resolve_path(currentPath, filename);
                    var fileContent = read_path(targetPath);
                    if (fileContent !== false && typeof fileContent === "string") {
                        output = fileContent.split("\n").slice(-10).join("\n");
                    } else { output = "tail: " + filename + ": No such file or directory"; }
                } else { output = "tail: missing file operand"; }
            }
            else if (mainCommand === "man") {
                var cmd = parts[1];
                if (cmd && commands_manual[cmd]) { output = commands_manual[cmd]; } 
                else { output = "man: command not found"; }
            }
            else {
                output = mainCommand + ": command not found";
            }
            
            if (mainCommand !== 'clear') {
                TerminalScreen.value = currentScreenText + '~$ ' + commandOrginal + "\n" + output + "\n\n";
                if (TerminalScreen.value.split("\n").length > TERMINAL_HEIGHT) {
                    TerminalScreen.value = TerminalScreen.value.split("\n").slice(-TERMINAL_HEIGHT).join("\n");
                }
            }

            event.value = ""; 
            CommandLine.defaultValue = "";
            CommandLine.value = "";
        }
    } catch (e) {
        console.println("Error: " + e.toString());
    }
}


var TerminalScreen = this.getField("TerminalScreen"); // The textarea field for terminal output
var CommandLine = this.getField("CommandLine"); // The text field where users input commands
processCommand(TerminalScreen, CommandLine, event); // Show help message on load

// try to refresh the screen to fix display issues
TerminalScreen.value = TerminalScreen.value
TerminalScreen.display = display.hidden;
TerminalScreen.display = display.visible;


var VERSION = "0.1.0";
var banner = `
Welcome to Linux.pdf v${VERSION} (created by @mohdmot)

 * Documentation:  https://github.com/mohdmot/Linux.pdf
 * Support:        https://github.com/mohdmot/Linux.pdf/issues

Type 'help' for a list of available commands.
`;

var TERMINAL_HEIGHT = 28;

this.getField("TerminalScreen").value = banner;
this.getField("TerminalScreen").spellCheck = false;

var commands = {
    help: "Show this message",
    pwd: "Get current directory",
    ls: "List directory contents",
    clear: "Clear the terminal screen",
    cd: "Change directory",
    touch: "Create an empty file",
    mkdir: "Create a new directory",
    cp: "Copy files and directories",
    mv: "Move or rename files and directories",
    rm: "Remove files or directories",
    rmdir: "Remove empty directories",
    cat: "Display file contents",
    head: "Display the first few lines of a file",
    tail: "Display the last few lines of a file",
    man: "Show manual for a command",
    whoami: "Display the current user",
    uname: "Display system information",
    echo: "Display a line of text",
};

var commands_manual = {
    help: "Usage: help\n\nShow this message.",
    pwd: "Usage: pwd\n\nGet current directory.",
    ls: "Usage: ls [directory]\n\nList directory contents. If no directory is specified, lists the current directory.",
    clear: "Usage: clear\n\nClear the terminal screen.",
    cd: "Usage: cd [directory]\n\nChange directory. If no directory is specified, changes to the root directory.",
    touch: "Usage: touch <filename>\n\nCreate an empty file with the specified name in the current directory.",
    mkdir: "Usage: mkdir <directory>\n\nCreate a new directory with the specified name in the current directory.",
    cp: "Usage: cp <source> <destination>\n\nCopy files and directories from source to destination.",
    mv: "Usage: mv <source> <destination>\n\nMove or rename files and directories from source to destination.",
    rm: "Usage: rm <file>\n\nRemove the specified file.",
    rmdir: "Usage: rmdir <directory>\n\nRemove the specified directory.",
    cat: "Usage: cat <file>\n\nDisplay the contents of the specified file.",
    head: "Usage: head <file>\n\nDisplay the first few lines of the specified file.",
    tail: "Usage: tail <file>\n\nDisplay the last few lines of the specified file.",
    man: "Usage: man <command>\n\nShow the manual for the specified command.",
    whoami: "Usage: whoami\n\nDisplay the current user.",
    uname: "Usage: uname\n\nDisplay system information.",
    echo: "Usage: echo <text>\n\nDisplay the specified text.",
};


var currentPath = "/";
var STORAGE = {"welcome.txt": "Welcome to Linux.pdf!"}; // Object to simulate file system storage

function read_path(path) {
    path = path.split("/").filter(p => p !== ""); 
    var specifiedPath = STORAGE;
    
    for (var i = 0; i < path.length; i++) {
        var currentKey = path[i];
        
        if (specifiedPath[currentKey] !== undefined) {
            // إذا كان هذا هو الجزء الأخير في المسار، نأخذه مباشرة (سواء ملف أو مجلد)
            if (i === path.length - 1) {
                specifiedPath = specifiedPath[currentKey];
            } 
            // إذا كنا في منتصف المسار، يجب أن يكون العنصر مجلداً (object) لنستمر
            else if (typeof specifiedPath[currentKey] === "object") {
                specifiedPath = specifiedPath[currentKey];
            } 
            else {
                return false; // حاول المرور عبر ملف نصي كأنه مجلد
            }
        } else {
            return false; // المسار غير موجود
        }
    }
    return specifiedPath;
}

function add_to_path(path, content, overwrite = true) {
    path = path.split("/").filter(p => p !== "");
    var specifiedPath = STORAGE;
    for (var i = 0; i < path.length - 1; i++) {
        if (specifiedPath[path[i]] && typeof specifiedPath[path[i]] === "object") {
            specifiedPath = specifiedPath[path[i]];
        }else {
            return false; // Path does not exist
        }
    }
    if (overwrite || !specifiedPath[path[path.length - 1]]) {
        specifiedPath[path[path.length - 1]] = content;
    }else if (typeof specifiedPath[path[path.length - 1]] === "string") {
        specifiedPath[path[path.length - 1]] += content;
    } else {
        return false; // Cannot append to a directory
    }
    return true; // Successfully added to path
}

function remove_from_path(path) {
    path = path.split("/").filter(p => p !== "");
    var specifiedPath = STORAGE;
    for (var i = 0; i < path.length - 1; i++) {
        if (specifiedPath[path[i]] && typeof specifiedPath[path[i]] === "object") {
            specifiedPath = specifiedPath[path[i]];
        }else {
            return false; // Path does not exist
        }
    }
    delete specifiedPath[path[path.length - 1]];
    return true; // Successfully removed from path
}


function resolve_path(current, input) {
    if (!input || input === ".") return current;
    
    // إذا كان المسار يبدأ بـ / فهو مسار مطلق، وإلا فهو مسار نسبي ندمجه مع الحالي
    var fullPath = input.startsWith("/") ? input : (current + "/" + input);
    
    // تفكيك المسار ومعالجة النقاط
    var parts = fullPath.split("/").filter(p => p !== "");
    var resolvedParts = [];
    
    for (var i = 0; i < parts.length; i++) {
        if (parts[i] === "..") {
            resolvedParts.pop(); // الرجوع خطوة للخلف
        } else if (parts[i] !== ".") {
            resolvedParts.push(parts[i]);
        }
    }
    
    return "/" + resolvedParts.join("/");
}
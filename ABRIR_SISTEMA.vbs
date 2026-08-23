Set WshShell = CreateObject("WScript.Shell")
Set fso = CreateObject("Scripting.FileSystemObject")
currentDir = fso.GetParentFolderName(WScript.ScriptFullName)

If fso.FileExists(currentDir & "\bin\index.html") Then
    WshShell.Run """" & currentDir & "\bin\index.html""", 1, False
ElseIf fso.FileExists(currentDir & "\dist\index.html") Then
    WshShell.Run """" & currentDir & "\dist\index.html""", 1, False
Else
    WshShell.Run """" & currentDir & "\index.html""", 1, False
End If

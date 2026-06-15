import Editor from '@monaco-editor/react';

interface CodeEditorProps {
  code: string;
  setCode: (value: string) => void;
  isDarkMode: boolean;
}

export default function CodeEditor({ code, setCode, isDarkMode }: CodeEditorProps) {
  return (
    <Editor
      height="100%"
      language="python"
      theme={isDarkMode ? 'vs-dark' : 'light'}
      value={code}
      onChange={(value) => setCode(value || '')}
      options={{
        minimap: { enabled: false },
        fontSize: 14,
        fontFamily: '"Cascadia Code", "Fira Code", Consolas, "Courier New", monospace',
        fontLigatures: true,
        lineHeight: 22,
        padding: { top: 16, bottom: 16 },
        scrollBeyondLastLine: false,
        smoothScrolling: true,
        cursorBlinking: 'smooth',
        cursorSmoothCaretAnimation: 'on',
        renderLineHighlight: 'all',
        bracketPairColorization: { enabled: true },
        folding: true,
        wordWrap: 'off',
        tabSize: 4,
        insertSpaces: true,
        autoClosingBrackets: 'always',
        autoClosingQuotes: 'always',
        formatOnPaste: true,
        suggest: { showWords: true },
      }}
    />
  );
}

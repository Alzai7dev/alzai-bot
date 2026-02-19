
import React, { useState, useEffect, useRef } from 'react';

const PythonIDE: React.FC = () => {
  const [code, setCode] = useState('print("Hello Az7 AI!")\n\n# Coba hitung sesuatu\na = 10\nb = 5\nprint(f"Hasil {a} + {b} adalah {a+b}")');
  const [output, setOutput] = useState('');
  const [error, setError] = useState('');
  const [isRunning, setIsRunning] = useState(false);
  const [isLoaded, setIsLoaded] = useState(false);
  const pyodideRef = useRef<any>(null);
  const editorRef = useRef<HTMLTextAreaElement>(null);
  const gutterRef = useRef<HTMLDivElement>(null);

  const snippets = [
    { name: 'Hello World', code: 'print("Hello, Az7 AI Suite!")' },
    { name: 'Simple Loop', code: 'for i in range(5):\n    print(f"Iterasi ke-{i+1}")' },
    { name: 'Indentation Test', code: 'umur = 10\nif umur >= 10:\n    print("udah mau remaja")\nelse:\n    print("masih bocil")' },
  ];

  useEffect(() => {
    const loadPyodide = async () => {
      if (pyodideRef.current) return;
      const script = document.createElement('script');
      script.src = "https://cdn.jsdelivr.net/pyodide/v0.25.0/full/pyodide.js";
      script.async = true;
      script.onload = async () => {
        try {
          pyodideRef.current = await (window as any).loadPyodide();
          setIsLoaded(true);
        } catch (e) {
          setError("Gagal memuat Python engine. Refresh halaman.");
        }
      };
      document.head.appendChild(script);
    };
    loadPyodide();
  }, []);

  const runCode = async () => {
    if (!pyodideRef.current) return;
    setIsRunning(true);
    setOutput('');
    setError('');
    try {
      await pyodideRef.current.runPythonAsync(`
import sys
import io
sys.stdout = io.StringIO()
      `);
      await pyodideRef.current.runPythonAsync(code);
      const result = await pyodideRef.current.runPythonAsync("sys.stdout.getvalue()");
      setOutput(result || '(Selesai tanpa output)');
    } catch (err: any) {
      setError(err.message);
    } finally {
      setIsRunning(false);
    }
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLTextAreaElement>) => {
    if (e.key === 'Tab') {
      e.preventDefault();
      const start = e.currentTarget.selectionStart;
      const end = e.currentTarget.selectionEnd;
      const newValue = code.substring(0, start) + "    " + code.substring(end);
      setCode(newValue);
      setTimeout(() => {
        if (editorRef.current) {
          editorRef.current.selectionStart = editorRef.current.selectionEnd = start + 4;
        }
      }, 0);
    }

    if (e.key === 'Enter') {
      const textarea = e.currentTarget;
      const start = textarea.selectionStart;
      const textBefore = textarea.value.substring(0, start);
      const lines = textBefore.split('\n');
      const lastLine = lines[lines.length - 1];
      
      // Get current indentation (leading spaces)
      const indentMatch = lastLine.match(/^\s*/);
      const currentIndent = indentMatch ? indentMatch[0] : "";
      
      // If previous line ends with ':', add extra 4 spaces
      const extraIndent = lastLine.trim().endsWith(':') ? "    " : "";
      const totalIndent = currentIndent + extraIndent;

      if (totalIndent) {
        e.preventDefault();
        const textAfter = textarea.value.substring(start);
        const newValue = textBefore + "\n" + totalIndent + textAfter;
        setCode(newValue);
        
        setTimeout(() => {
          textarea.selectionStart = textarea.selectionEnd = start + 1 + totalIndent.length;
        }, 0);
      }
    }
  };

  const downloadFile = () => {
    const blob = new Blob([code], { type: 'text/plain' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.download = 'az7_project.py';
    link.href = url;
    link.click();
    URL.revokeObjectURL(url);
  };

  const lineNumbers = code.split('\n').map((_, i) => i + 1);

  const syncScroll = (e: React.UIEvent<HTMLTextAreaElement>) => {
    if (gutterRef.current) {
      gutterRef.current.scrollTop = e.currentTarget.scrollTop;
    }
  };

  return (
    <div className="max-w-6xl mx-auto h-[80vh] flex flex-col bg-slate-900 rounded-[2.5rem] border border-slate-800 overflow-hidden shadow-2xl">
      <header className="p-6 border-b border-slate-800 flex flex-wrap gap-4 justify-between items-center bg-slate-950/40">
        <div className="flex items-center space-x-4">
          <div className="w-12 h-12 bg-blue-600 rounded-2xl flex items-center justify-center shadow-lg">
            <i className="fas fa-terminal text-white"></i>
          </div>
          <div>
            <h2 className="text-xl font-black text-white">Python Studio</h2>
            <p className="text-[10px] font-bold text-slate-500 uppercase tracking-widest">Client-Side Engine</p>
          </div>
        </div>
        <div className="flex items-center space-x-3">
          <button onClick={downloadFile} className="w-12 h-12 bg-slate-800 hover:bg-slate-700 text-slate-300 rounded-2xl flex items-center justify-center transition-all border border-slate-700" title="Download .py">
            <i className="fas fa-download"></i>
          </button>
          <button onClick={runCode} disabled={isRunning || !isLoaded} className={`px-8 py-3 rounded-2xl font-black text-sm flex items-center transition-all ${isRunning || !isLoaded ? 'bg-slate-800 text-slate-500' : 'bg-blue-600 hover:bg-blue-500 text-white shadow-lg shadow-blue-600/20'}`}>
            {isRunning ? <i className="fas fa-circle-notch fa-spin mr-2"></i> : <i className="fas fa-play mr-2"></i>}
            Run Code
          </button>
        </div>
      </header>

      <div className="flex-grow flex flex-col lg:flex-row overflow-hidden">
        <div className="w-full lg:w-56 bg-slate-950/60 border-r border-slate-800 p-6 space-y-3 overflow-y-auto scrollbar-hide">
          <h3 className="text-[10px] font-black uppercase text-slate-500 mb-4 tracking-widest">Templates</h3>
          {snippets.map(s => (
            <button key={s.name} onClick={() => setCode(s.code)} className="w-full text-left p-3 rounded-xl bg-slate-900 border border-slate-800 text-[10px] font-bold text-slate-400 hover:text-white transition-all hover:border-blue-500">
              {s.name}
            </button>
          ))}
        </div>
        
        <div className="flex-grow flex bg-slate-950 relative overflow-hidden">
          <div ref={gutterRef} className="w-12 bg-slate-900/50 text-right pr-3 pt-6 font-mono text-[13px] text-slate-600 select-none overflow-hidden leading-relaxed">
            {lineNumbers.map(n => <div key={n} className="h-[22px] flex items-center justify-end">{n}.</div>)}
          </div>
          <textarea 
            ref={editorRef}
            value={code} 
            onChange={(e) => setCode(e.target.value)} 
            onKeyDown={handleKeyDown}
            onScroll={syncScroll}
            className="flex-grow bg-transparent px-2 pt-6 font-mono text-[14px] text-blue-300 outline-none resize-none leading-relaxed overflow-y-auto scrollbar-hide" 
            spellCheck={false} 
            autoCapitalize="none"
          />
        </div>

        <div className="lg:w-1/3 flex flex-col bg-black/40 p-6 font-mono text-xs overflow-y-auto scrollbar-hide">
          <h3 className="text-[10px] font-black uppercase text-slate-500 mb-4 tracking-widest">Console</h3>
          {error ? <div className="text-red-400 p-4 bg-red-500/10 rounded-2xl border border-red-500/20">{error}</div> : <pre className="text-slate-300 p-4 bg-white/5 rounded-2xl border border-white/5 whitespace-pre-wrap">{output}</pre>}
        </div>
      </div>
    </div>
  );
};

export default PythonIDE;


import React, { useState } from 'react';

const Calculator: React.FC = () => {
  const [display, setDisplay] = useState('0');
  const [equation, setEquation] = useState('');
  const [shouldReset, setShouldReset] = useState(false);

  const handleNumber = (num: string) => {
    if (display === '0' || shouldReset) {
      setDisplay(num);
      setShouldReset(false);
    } else {
      setDisplay(display + num);
    }
  };

  const handleOperator = (op: string) => {
    setEquation(display + ' ' + op + ' ');
    setShouldReset(true);
  };

  const clear = () => {
    setDisplay('0');
    setEquation('');
  };

  const deleteDigit = () => {
    if (display.length === 1) {
      setDisplay('0');
    } else {
      setDisplay(display.slice(0, -1));
    }
  };

  const calculate = () => {
    try {
      const fullEquation = equation + display;
      // Gunakan Function constructor sebagai alternatif eval yang lebih aman sedikit
      const result = new Function(`return ${fullEquation.replace('×', '*').replace('÷', '/')}`)();
      
      setEquation(fullEquation + ' =');
      setDisplay(Number(result.toFixed(8)).toString());
      setShouldReset(true);
    } catch (e) {
      setDisplay('Error');
      setShouldReset(true);
    }
  };

  const specialOp = (type: string) => {
    const val = parseFloat(display);
    let result = 0;
    if (type === 'sqr') result = val * val;
    if (type === 'sqrt') result = Math.sqrt(val);
    if (type === 'percent') result = val / 100;
    
    setDisplay(Number(result.toFixed(8)).toString());
    setShouldReset(true);
  };

  const btnClass = "h-16 rounded-2xl flex items-center justify-center text-lg font-black transition-all active:scale-90 shadow-lg";
  const numClass = `${btnClass} bg-slate-800/40 text-slate-200 border border-slate-700/50 hover:bg-slate-700/50`;
  const opClass = `${btnClass} bg-indigo-600/20 text-indigo-400 border border-indigo-500/30 hover:bg-indigo-600 hover:text-white`;
  const specialClass = `${btnClass} bg-slate-900 text-slate-500 border border-slate-800 hover:text-white`;

  return (
    <div className="max-w-md mx-auto">
      <div className="bg-slate-900/60 p-8 rounded-[3rem] border border-slate-800 shadow-2xl">
        <header className="mb-8 flex items-center justify-between">
          <div>
            <h2 className="text-2xl font-black text-cyan-400">Az7 Calculator</h2>
            <p className="text-[10px] font-bold text-slate-500 uppercase tracking-widest">Precision Math Studio</p>
          </div>
          <div className="w-10 h-10 bg-cyan-600/10 rounded-xl flex items-center justify-center">
            <i className="fas fa-calculator text-cyan-500"></i>
          </div>
        </header>

        {/* Display */}
        <div className="bg-slate-950/80 rounded-[2rem] p-6 mb-8 border border-slate-800/50 text-right overflow-hidden shadow-inner">
          <div className="h-6 text-slate-600 text-sm font-bold truncate mb-1">{equation}</div>
          <div className="text-4xl font-black text-white truncate tracking-tighter">{display}</div>
        </div>

        {/* Buttons Grid */}
        <div className="grid grid-cols-4 gap-3">
          <button onClick={clear} className={`${specialClass} text-red-400 hover:bg-red-500/10`}>C</button>
          <button onClick={() => specialOp('sqr')} className={specialClass}>x²</button>
          <button onClick={() => specialOp('sqrt')} className={specialClass}>√</button>
          <button onClick={() => handleOperator('÷')} className={opClass}>÷</button>

          <button onClick={() => handleNumber('7')} className={numClass}>7</button>
          <button onClick={() => handleNumber('8')} className={numClass}>8</button>
          <button onClick={() => handleNumber('9')} className={numClass}>9</button>
          <button onClick={() => handleOperator('×')} className={opClass}>×</button>

          <button onClick={() => handleNumber('4')} className={numClass}>4</button>
          <button onClick={() => handleNumber('5')} className={numClass}>5</button>
          <button onClick={() => handleNumber('6')} className={numClass}>6</button>
          <button onClick={() => handleOperator('-')} className={opClass}>-</button>

          <button onClick={() => handleNumber('1')} className={numClass}>1</button>
          <button onClick={() => handleNumber('2')} className={numClass}>2</button>
          <button onClick={() => handleNumber('3')} className={numClass}>3</button>
          <button onClick={() => handleOperator('+')} className={opClass}>+</button>

          <button onClick={() => specialOp('percent')} className={numClass}>%</button>
          <button onClick={() => handleNumber('0')} className={numClass}>0</button>
          <button onClick={deleteDigit} className={numClass}><i className="fas fa-backspace"></i></button>
          <button onClick={calculate} className={`${btnClass} bg-cyan-600 text-white shadow-cyan-600/20 hover:bg-cyan-500`}>=</button>
        </div>

        <div className="mt-8 pt-6 border-t border-slate-800 text-center">
          <p className="text-[9px] font-black text-slate-700 uppercase tracking-widest italic">
            Engineered for Accuracy &bull; Az7 Logic Core
          </p>
        </div>
      </div>
    </div>
  );
};

export default Calculator;

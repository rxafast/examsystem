import React, { useState, useMemo, useEffect } from 'react';
import { 
  LayoutDashboard, 
  Settings, 
  Users, 
  Trophy, 
  Plus, 
  Trash2, 
  Save, 
  ChevronRight, 
  Award, 
  BookOpen, 
  GraduationCap,
  BarChart3,
  Download,
  School,
  Filter,
  FileUp,
  X,
  AlertCircle,
  ArrowUpAZ
} from 'lucide-react';

// --- Components ---

const Card = ({ children, className = "", noPadding = false }) => (
  <div className={`bg-white rounded-xl shadow-sm border border-slate-200 overflow-hidden ${className}`}>
    <div className={noPadding ? "" : "p-4 sm:p-6"}>
      {children}
    </div>
  </div>
);

const Button = ({ children, onClick, variant = 'primary', className = "", disabled = false, size = 'normal', title="" }) => {
  const baseStyle = "rounded-lg font-medium transition-all duration-200 flex items-center justify-center gap-2 active:scale-95 touch-manipulation";
  const sizes = {
    sm: "px-3 py-1.5 text-sm",
    normal: "px-4 py-2.5 sm:py-2",
  };
  const variants = {
    primary: "bg-indigo-600 text-white hover:bg-indigo-700 shadow-sm hover:shadow",
    secondary: "bg-white text-slate-700 border border-slate-300 hover:bg-slate-50",
    danger: "bg-red-50 text-red-600 border border-red-100 hover:bg-red-100",
    ghost: "text-slate-600 hover:bg-slate-100"
  };
  
  return (
    <button 
      onClick={onClick} 
      disabled={disabled}
      title={title}
      className={`${baseStyle} ${sizes[size]} ${variants[variant]} ${disabled ? 'opacity-50 cursor-not-allowed' : ''} ${className}`}
    >
      {children}
    </button>
  );
};

const Input = ({ label, className = "", ...props }) => (
  <div className="flex flex-col gap-1.5 w-full">
    {label && <label className="text-sm font-semibold text-slate-700">{label}</label>}
    <input 
      className={`w-full px-3 py-2.5 sm:py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 outline-none transition-all ${className}`}
      {...props} 
    />
  </div>
);

const Select = ({ label, options, value, onChange, className = "" }) => (
  <div className="flex flex-col gap-1.5 w-full">
    {label && <label className="text-sm font-semibold text-slate-700">{label}</label>}
    <select 
      value={value} 
      onChange={onChange}
      className={`w-full px-3 py-2.5 sm:py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 outline-none transition-all bg-white ${className}`}
    >
      {options.map(opt => (
        <option key={opt.value} value={opt.value}>{opt.label}</option>
      ))}
    </select>
  </div>
);

// --- Helper Functions ---

// Smart sort for alphanumeric roll numbers (e.g. "1, 2, 10" instead of "1, 10, 2")
const smartSortStudents = (studentsList) => {
  return [...studentsList].sort((a, b) => {
    // First compare by Class Name
    const classCompare = a.className.localeCompare(b.className);
    if (classCompare !== 0) return classCompare;

    // Then compare by Roll Number (Numeric aware)
    return a.rollNo.localeCompare(b.rollNo, undefined, { numeric: true, sensitivity: 'base' });
  });
};

// --- Main Application ---

export default function App() {
  const [activeTab, setActiveTab] = useState('dashboard');
  const [showImportModal, setShowImportModal] = useState(false);

  // State: Data
  const [examConfig, setExamConfig] = useState({
    title: "Mid-Term Examination 2024",
    classes: ['BSCS-1A', 'BSCS-1B', 'BBA-2'], 
    subjects: [
      { id: 'sub_1', name: 'Mathematics', total: 100 },
      { id: 'sub_2', name: 'Physics', total: 100 },
      { id: 'sub_3', name: 'Computer Science', total: 100 },
      { id: 'sub_4', name: 'English', total: 50 }
    ]
  });

  const [students, setStudents] = useState([
    { id: 'st_1', name: 'Alice Johnson', rollNo: 'CS-001', className: 'BSCS-1A', scores: { 'sub_1': 95, 'sub_2': 88, 'sub_3': 92, 'sub_4': 45 } },
    { id: 'st_2', name: 'Bob Smith', rollNo: 'CS-002', className: 'BSCS-1A', scores: { 'sub_1': 78, 'sub_2': 82, 'sub_3': 85, 'sub_4': 40 } },
    { id: 'st_3', name: 'Charlie Davis', rollNo: 'BBA-001', className: 'BBA-2', scores: { 'sub_1': 98, 'sub_2': 95, 'sub_3': 96, 'sub_4': 48 } },
    { id: 'st_4', name: 'Diana Evans', rollNo: 'CS-003', className: 'BSCS-1B', scores: { 'sub_1': 65, 'sub_2': 70, 'sub_3': 75, 'sub_4': 35 } },
  ]);

  // Ensure students are sorted initially
  useEffect(() => {
    setStudents(prev => smartSortStudents(prev));
  }, []); // Run once on mount

  // Global Filter State
  const [selectedClassFilter, setSelectedClassFilter] = useState('ALL'); 

  // Derived State: Calculations
  const processedData = useMemo(() => {
    const examTotal = examConfig.subjects.reduce((sum, sub) => sum + parseInt(sub.total || 0), 0);
    
    // 1. Calculate Totals & Percentages per student
    let data = students.map(student => {
      const totalObtained = examConfig.subjects.reduce((sum, sub) => {
        return sum + (parseFloat(student.scores[sub.id]) || 0);
      }, 0);
      
      return {
        ...student,
        totalObtained,
        percentage: examTotal > 0 ? ((totalObtained / examTotal) * 100).toFixed(2) : 0
      };
    });

    // 2. Assign Overall Rank
    data.sort((a, b) => b.totalObtained - a.totalObtained);
    data = data.map((student, index) => ({
      ...student,
      overallRank: index + 1
    }));

    // 3. Assign Class Rank
    const classGroups = {};
    examConfig.classes.forEach(cls => classGroups[cls] = []);
    data.forEach(student => {
      if (!classGroups[student.className]) classGroups[student.className] = [];
      classGroups[student.className].push(student);
    });

    Object.keys(classGroups).forEach(cls => {
      classGroups[cls].sort((a, b) => b.totalObtained - a.totalObtained);
      classGroups[cls].forEach((student, idx) => {
        const mainStudent = data.find(s => s.id === student.id);
        if (mainStudent) mainStudent.classRank = idx + 1;
      });
    });

    const getSubjectRank = (studentId, subjectId, scopeClass = 'ALL') => {
      let pool = [...students];
      if (scopeClass !== 'ALL') {
        pool = pool.filter(s => s.className === scopeClass);
      }
      pool.sort((a, b) => (parseFloat(b.scores[subjectId]) || 0) - (parseFloat(a.scores[subjectId]) || 0));
      return pool.findIndex(s => s.id === studentId) + 1;
    };

    return { data, examTotal, getSubjectRank };
  }, [students, examConfig]);

  // --- Handlers ---

  const handleAddSubject = () => {
    const newId = `sub_${Date.now()}`;
    setExamConfig(prev => ({
      ...prev,
      subjects: [...prev.subjects, { id: newId, name: '', total: 100 }]
    }));
  };

  const handleAddClass = () => {
    const className = prompt("Enter new Class Name (e.g. BSCS-3A):");
    if (className && !examConfig.classes.includes(className)) {
      setExamConfig(prev => ({
        ...prev,
        classes: [...prev.classes, className]
      }));
    }
  };

  const handleRemoveClass = (cls) => {
    if (confirm(`Remove class "${cls}"?`)) {
      setExamConfig(prev => ({
        ...prev,
        classes: prev.classes.filter(c => c !== cls)
      }));
    }
  };

  const handleUpdateSubject = (id, field, value) => {
    setExamConfig(prev => ({
      ...prev,
      subjects: prev.subjects.map(s => s.id === id ? { ...s, [field]: value } : s)
    }));
  };

  const handleRemoveSubject = (id) => {
    setExamConfig(prev => ({
      ...prev,
      subjects: prev.subjects.filter(s => s.id !== id)
    }));
  };

  const handleAddStudent = () => {
    const newId = `st_${Date.now()}`;
    const defaultClass = selectedClassFilter !== 'ALL' ? selectedClassFilter : examConfig.classes[0] || '';
    
    // Add new empty student
    setStudents(prev => {
      const newList = [...prev, { id: newId, name: '', rollNo: '', className: defaultClass, scores: {} }];
      // Note: We don't sort here immediately because RollNo is empty. 
      // It will sort when user refreshes or imports, or we can sort in render.
      return newList; 
    });
  };

  const handleUpdateStudent = (id, field, value) => {
    setStudents(prev => prev.map(s => s.id === id ? { ...s, [field]: value } : s));
  };

  // Re-sort function triggered by user manually
  const handleSortStudents = () => {
    setStudents(prev => smartSortStudents(prev));
  };

  const handleScoreUpdate = (studentId, subjectId, value) => {
    setStudents(prev => prev.map(s => {
      if (s.id === studentId) {
        return {
          ...s,
          scores: { ...s.scores, [subjectId]: value }
        };
      }
      return s;
    }));
  };

  const handleDeleteStudent = (id) => {
    if(confirm("Are you sure you want to delete this student?")) {
      setStudents(prev => prev.filter(s => s.id !== id));
    }
  };

  // --- Import Modal Logic ---
  const ImportModal = () => {
    const [importText, setImportText] = useState('');
    const [targetClass, setTargetClass] = useState(examConfig.classes[0] || '');
    const [stats, setStats] = useState({ count: 0 });

    useEffect(() => {
      const count = importText.split('\n').filter(l => l.trim().length > 0).length;
      setStats({ count });
    }, [importText]);

    const handleImport = () => {
      if (!importText.trim()) return;
      if (!targetClass) {
        alert("Please select a target class first.");
        return;
      }

      const lines = importText.split('\n');
      const newStudents = [];
      let skippedCount = 0;
      
      // Get existing Roll Numbers for this class to prevent duplicates
      const existingRollNos = new Set(
        students
          .filter(s => s.className === targetClass)
          .map(s => s.rollNo.toLowerCase().trim())
      );

      lines.forEach((line, idx) => {
        const trimmed = line.trim();
        if (!trimmed) return;

        let parts = trimmed.split(/[\t,]+/);
        
        if (parts.length >= 2) {
           const rollNoRaw = parts[0].trim();
           const name = parts.slice(1).join(' ').trim();
           
           if (rollNoRaw && name) {
             // Check Duplicate
             if (existingRollNos.has(rollNoRaw.toLowerCase())) {
               skippedCount++;
               return; // Skip this iteration
             }

             newStudents.push({
               id: `st_imp_${Date.now()}_${idx}`,
               rollNo: rollNoRaw,
               name,
               className: targetClass,
               scores: {}
             });
             // Add to local set to prevent duplicates within the import list itself
             existingRollNos.add(rollNoRaw.toLowerCase());
           }
        }
      });

      if (newStudents.length > 0) {
        setStudents(prev => {
          const combined = [...prev, ...newStudents];
          return smartSortStudents(combined); // Sort immediately after import
        });
        setShowImportModal(false);
        setImportText('');
        alert(`Success!\nAdded: ${newStudents.length} students.\nSkipped (Duplicates): ${skippedCount}`);
      } else if (skippedCount > 0) {
        alert(`No new students added.\nSkipped ${skippedCount} duplicate Roll Numbers.`);
      } else {
        alert("Could not parse data. Ensure format is: RollNo, Name");
      }
    };

    if (!showImportModal) return null;

    return (
      <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4 backdrop-blur-sm">
        <div className="bg-white rounded-xl shadow-xl w-full max-w-lg animate-in zoom-in-95 duration-200">
          <div className="p-5 border-b border-slate-100 flex justify-between items-center">
             <h3 className="font-bold text-lg text-slate-800 flex items-center gap-2">
               <FileUp size={20} className="text-indigo-600"/> Import Students
             </h3>
             <button onClick={() => setShowImportModal(false)} className="text-slate-400 hover:text-slate-600">
               <X size={24} />
             </button>
          </div>
          <div className="p-6 space-y-4">
            <Select 
              label="Select Target Class"
              options={examConfig.classes.map(c => ({ label: c, value: c }))}
              value={targetClass}
              onChange={(e) => setTargetClass(e.target.value)}
            />
            
            <div>
              <div className="flex justify-between mb-1">
                <label className="text-sm font-semibold text-slate-700">Paste Data (Excel/CSV)</label>
                <span className="text-xs text-slate-400">Format: RollNo [tab/comma] Name</span>
              </div>
              <textarea 
                className="w-full h-40 border border-slate-300 rounded-lg p-3 text-sm font-mono focus:ring-2 focus:ring-indigo-500 outline-none"
                placeholder={`101, John Doe\n102, Jane Smith\n...`}
                value={importText}
                onChange={(e) => setImportText(e.target.value)}
              ></textarea>
              <div className="mt-2 text-xs text-slate-500 bg-amber-50 text-amber-800 border border-amber-100 p-2 rounded flex gap-2 items-start">
                 <AlertCircle size={14} className="mt-0.5 shrink-0" /> 
                 <span>Duplicate Roll Numbers will be automatically skipped. Students will be added in ascending order.</span>
              </div>
            </div>
          </div>
          <div className="p-5 bg-slate-50 rounded-b-xl flex justify-between items-center">
            <span className="text-sm text-slate-500">{stats.count} lines detected</span>
            <div className="flex gap-3">
               <Button variant="ghost" onClick={() => setShowImportModal(false)}>Cancel</Button>
               <Button onClick={handleImport} disabled={stats.count === 0}>Import Data</Button>
            </div>
          </div>
        </div>
      </div>
    );
  };

  // --- Sub-Components (Views) ---

  const DashboardView = () => {
    const filteredData = selectedClassFilter === 'ALL' 
      ? processedData.data 
      : processedData.data.filter(s => s.className === selectedClassFilter);

    if (selectedClassFilter !== 'ALL') {
      filteredData.sort((a, b) => b.totalObtained - a.totalObtained);
    }

    const topStudent = filteredData.length > 0 ? filteredData[0] : null;
    const avgScore = filteredData.length > 0 
      ? (filteredData.reduce((acc, curr) => acc + curr.totalObtained, 0) / filteredData.length).toFixed(1)
      : 0;

    return (
      <div className="space-y-4 sm:space-y-6 animate-in fade-in duration-500 pb-20 sm:pb-0">
        
        {/* Filter Bar */}
        <div className="flex items-center gap-2 bg-white p-2 rounded-lg border border-slate-200 shadow-sm overflow-x-auto">
          <Filter size={18} className="text-slate-500 ml-2" />
          <span className="text-sm font-medium text-slate-700 whitespace-nowrap">Result Filter:</span>
          <div className="flex gap-2">
            <button 
              onClick={() => setSelectedClassFilter('ALL')}
              className={`px-3 py-1 rounded-md text-sm whitespace-nowrap transition-colors ${selectedClassFilter === 'ALL' ? 'bg-indigo-100 text-indigo-700 font-medium' : 'hover:bg-slate-100 text-slate-600'}`}
            >
              All Classes
            </button>
            {examConfig.classes.map(cls => (
              <button 
                key={cls}
                onClick={() => setSelectedClassFilter(cls)}
                className={`px-3 py-1 rounded-md text-sm whitespace-nowrap transition-colors ${selectedClassFilter === cls ? 'bg-indigo-100 text-indigo-700 font-medium' : 'hover:bg-slate-100 text-slate-600'}`}
              >
                {cls}
              </button>
            ))}
          </div>
        </div>

        {/* Stats Cards */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <Card className="bg-gradient-to-br from-indigo-500 to-indigo-600 text-white border-none">
            <div className="flex justify-between items-start">
              <div>
                <p className="text-indigo-100 font-medium text-sm sm:text-base">Students ({selectedClassFilter === 'ALL' ? 'Total' : selectedClassFilter})</p>
                <h3 className="text-3xl font-bold mt-1">{filteredData.length}</h3>
              </div>
              <Users className="text-indigo-200" size={24} />
            </div>
          </Card>
          <Card>
            <div className="flex justify-between items-start">
              <div>
                <p className="text-slate-500 font-medium text-sm sm:text-base">Class Average</p>
                <h3 className="text-3xl font-bold mt-1 text-slate-800">{avgScore} <span className="text-sm text-slate-400 font-normal">/ {processedData.examTotal}</span></h3>
              </div>
              <BarChart3 className="text-indigo-500" size={24} />
            </div>
          </Card>
          <Card>
            <div className="flex justify-between items-start">
              <div>
                <p className="text-slate-500 font-medium text-sm sm:text-base">Top Performer</p>
                <h3 className="text-xl font-bold mt-1 text-slate-800 truncate max-w-[200px]">
                  {topStudent ? topStudent.name : '-'}
                </h3>
                <p className="text-sm text-green-600 font-medium mt-1">
                  {topStudent ? `${topStudent.percentage}%` : ''}
                </p>
              </div>
              <Trophy className="text-yellow-500" size={24} />
            </div>
          </Card>
        </div>

        {/* Results Table */}
        <Card noPadding className="overflow-hidden">
          <div className="p-4 sm:p-6 border-b border-slate-100 flex justify-between items-center bg-slate-50/50">
            <h2 className="text-lg font-bold text-slate-800 flex items-center gap-2">
              <Award className="text-indigo-500" size={20} />
              <span className="truncate">Detailed Result Sheet</span>
            </h2>
            <Button variant="secondary" size="sm" onClick={() => window.print()}>
              <Download size={16} /> <span className="hidden sm:inline">Report</span>
            </Button>
          </div>
          <div className="overflow-x-auto w-full">
            <table className="w-full text-left text-sm min-w-[900px]">
              <thead className="bg-slate-50 border-b border-slate-200">
                <tr>
                  <th className="px-4 py-3 font-semibold text-slate-700 w-16 text-center">Rank</th>
                  <th className="px-4 py-3 font-semibold text-slate-700">Student Info</th>
                  <th className="px-4 py-3 font-semibold text-slate-700 w-32">Class</th>
                  {examConfig.subjects.map(sub => (
                    <th key={sub.id} className="px-4 py-3 font-semibold text-slate-700 text-center w-24">
                      <div className="flex flex-col items-center leading-tight">
                        <span className="truncate max-w-[80px]">{sub.name}</span>
                        <span className="text-[10px] text-slate-400 font-normal">/{sub.total}</span>
                      </div>
                    </th>
                  ))}
                  <th className="px-4 py-3 font-semibold text-slate-700 text-right w-20">Total</th>
                  <th className="px-4 py-3 font-semibold text-slate-700 text-right w-20">%</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {filteredData.map((student, idx) => (
                  <tr key={student.id} className="hover:bg-slate-50 transition-colors">
                    <td className="px-4 py-3 text-center">
                      <div className="flex flex-col items-center gap-1">
                         <div className={`flex items-center justify-center w-7 h-7 rounded-full font-bold text-xs ${
                            student.classRank === 1 ? 'bg-yellow-100 text-yellow-700' :
                            student.classRank === 2 ? 'bg-slate-200 text-slate-700' :
                            student.classRank === 3 ? 'bg-orange-100 text-orange-800' :
                            'bg-slate-100 text-slate-500'
                          }`} title="Class Position">
                            {student.classRank}
                          </div>
                          {selectedClassFilter === 'ALL' && (
                             <span className="text-[10px] text-slate-400">Overall: #{student.overallRank}</span>
                          )}
                      </div>
                    </td>
                    <td className="px-4 py-3">
                      <div className="font-medium text-slate-800">{student.name}</div>
                      <div className="text-xs text-slate-500 font-mono">{student.rollNo}</div>
                    </td>
                    <td className="px-4 py-3">
                      <span className="inline-flex items-center px-2 py-1 rounded-md bg-indigo-50 text-indigo-700 text-xs font-medium">
                        {student.className}
                      </span>
                    </td>
                    {examConfig.subjects.map(sub => (
                      <td key={sub.id} className="px-4 py-3 text-center">
                        <div className="flex flex-col items-center">
                          <span className={`font-medium ${!student.scores[sub.id] ? 'text-slate-300' : 'text-slate-700'}`}>
                            {student.scores[sub.id] || '-'}
                          </span>
                        </div>
                      </td>
                    ))}
                    <td className="px-4 py-3 text-right font-bold text-slate-800">
                      {student.totalObtained}
                    </td>
                    <td className="px-4 py-3 text-right">
                      <span className={`px-2 py-1 rounded text-xs font-bold ${
                        parseFloat(student.percentage) >= 90 ? 'bg-green-100 text-green-700' :
                        parseFloat(student.percentage) >= 75 ? 'bg-blue-100 text-blue-700' :
                        parseFloat(student.percentage) >= 50 ? 'bg-yellow-100 text-yellow-700' :
                        'bg-red-100 text-red-700'
                      }`}>
                        {student.percentage}%
                      </span>
                    </td>
                  </tr>
                ))}
                {filteredData.length === 0 && (
                  <tr>
                    <td colSpan={10} className="px-6 py-12 text-center text-slate-400">
                      No students found in {selectedClassFilter}.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </Card>
      </div>
    );
  };

  const SetupView = () => (
    <div className="max-w-3xl mx-auto space-y-4 sm:space-y-6 animate-in slide-in-from-bottom-4 duration-500 pb-20 sm:pb-0">
      <Card>
        <h2 className="text-lg sm:text-xl font-bold text-slate-800 mb-4 flex items-center gap-2">
          <Settings size={20} className="text-indigo-600" /> Exam Configuration
        </h2>
        <Input 
          label="Exam Title" 
          placeholder="e.g. Mid-Term Fall 2024" 
          value={examConfig.title}
          onChange={(e) => setExamConfig({...examConfig, title: e.target.value})}
        />
      </Card>

      <Card>
        <div className="flex justify-between items-center mb-4">
          <h2 className="text-lg sm:text-xl font-bold text-slate-800 flex items-center gap-2">
            <School size={20} className="text-indigo-600" /> Classes / Batches
          </h2>
          <Button onClick={handleAddClass} size="sm" variant="secondary">
            <Plus size={16} /> Add Class
          </Button>
        </div>
        <div className="flex flex-wrap gap-2">
          {examConfig.classes.map((cls) => (
            <div key={cls} className="flex items-center gap-2 bg-slate-100 px-3 py-1.5 rounded-full border border-slate-200">
              <span className="font-medium text-slate-700 text-sm">{cls}</span>
              <button 
                onClick={() => handleRemoveClass(cls)}
                className="text-slate-400 hover:text-red-500 transition-colors"
              >
                <Trash2 size={14} />
              </button>
            </div>
          ))}
          {examConfig.classes.length === 0 && (
            <p className="text-slate-400 text-sm italic">No classes defined.</p>
          )}
        </div>
      </Card>

      <Card>
        <div className="flex justify-between items-center mb-4 sm:mb-6">
          <h2 className="text-lg sm:text-xl font-bold text-slate-800 flex items-center gap-2">
            <BookOpen size={20} className="text-indigo-600" /> Subjects
          </h2>
          <Button onClick={handleAddSubject} size="sm">
            <Plus size={16} /> Add Subject
          </Button>
        </div>
        <div className="space-y-4">
          {examConfig.subjects.map((sub, index) => (
            <div key={sub.id} className="flex flex-col sm:flex-row gap-3 sm:gap-4 sm:items-end bg-slate-50 p-3 sm:p-4 rounded-lg border border-slate-100">
              <div className="flex-1">
                <Input 
                  label={index === 0 ? "Subject Name" : ""} 
                  placeholder="Subject Name"
                  value={sub.name}
                  onChange={(e) => handleUpdateSubject(sub.id, 'name', e.target.value)}
                />
              </div>
              <div className="flex gap-3">
                <div className="w-24 sm:w-32">
                  <Input 
                    label={index === 0 ? "Max Marks" : ""}
                    type="number"
                    value={sub.total}
                    onChange={(e) => handleUpdateSubject(sub.id, 'total', e.target.value)}
                  />
                </div>
                <div className={index === 0 ? "pt-7" : ""}>
                   <Button variant="danger" className="h-[42px] sm:h-[42px] w-full justify-center" onClick={() => handleRemoveSubject(sub.id)}>
                    <Trash2 size={18} />
                  </Button>
                </div>
              </div>
            </div>
          ))}
        </div>
      </Card>
    </div>
  );

  const EntryView = () => {
    const [entryFilter, setEntryFilter] = useState(selectedClassFilter);

    // Filter AND Sort for Display
    const displayStudents = useMemo(() => {
      let filtered = entryFilter === 'ALL' 
        ? students 
        : students.filter(s => s.className === entryFilter);
      
      return smartSortStudents(filtered);
    }, [students, entryFilter]);

    return (
      <div className="space-y-4 sm:space-y-6 animate-in slide-in-from-bottom-4 duration-500 pb-20 sm:pb-0">
        
        {/* Controls Header */}
        <div className="bg-white p-4 rounded-xl shadow-sm border border-slate-200 sticky top-16 z-20 sm:static">
          <div className="flex flex-col gap-4">
             {/* Class Filter */}
             <div className="w-full">
                <label className="text-xs font-bold text-slate-500 uppercase tracking-wider mb-2 block">
                  Select Class to Edit
                </label>
                <div className="flex gap-2 overflow-x-auto pb-1">
                  <button 
                    onClick={() => setEntryFilter('ALL')}
                    className={`px-3 py-1.5 rounded-md text-sm whitespace-nowrap border transition-all ${entryFilter === 'ALL' ? 'bg-slate-800 text-white border-slate-800' : 'bg-white text-slate-600 border-slate-300'}`}
                  >
                    Show All
                  </button>
                  {examConfig.classes.map(cls => (
                    <button 
                      key={cls}
                      onClick={() => setEntryFilter(cls)}
                      className={`px-3 py-1.5 rounded-md text-sm whitespace-nowrap border transition-all ${entryFilter === cls ? 'bg-indigo-600 text-white border-indigo-600 shadow-md transform scale-105' : 'bg-white text-slate-600 border-slate-300'}`}
                    >
                      {cls}
                    </button>
                  ))}
                </div>
             </div>

             {/* Action Buttons */}
             <div className="flex gap-2 sm:justify-end border-t border-slate-100 pt-3 sm:border-t-0 sm:pt-0">
                <Button 
                   onClick={handleSortStudents}
                   variant="secondary"
                   size="normal"
                   className="flex-1 sm:flex-none"
                   title="Re-sort list by Roll No"
                >
                  <ArrowUpAZ size={18} /> <span className="sm:hidden">Sort</span>
                </Button>
                <Button 
                   onClick={() => setShowImportModal(true)} 
                   variant="secondary" 
                   size="normal"
                   className="flex-1 sm:flex-none"
                >
                  <FileUp size={18} /> Import List
                </Button>
                <Button 
                   onClick={handleAddStudent} 
                   size="normal"
                   className="flex-1 sm:flex-none"
                >
                  <Plus size={18} /> Add Single
                </Button>
             </div>
          </div>
        </div>

        {/* Student Cards */}
        <div className="space-y-4">
          {displayStudents.map((student, index) => (
            <Card key={student.id} className="hover:shadow-md transition-shadow">
              <div className="flex flex-col lg:flex-row gap-4 sm:gap-6">
                
                {/* Student Info Column */}
                <div className="flex flex-col gap-3 min-w-[200px] border-b lg:border-b-0 lg:border-r border-slate-100 pb-4 lg:pb-0 lg:pr-4">
                   <div className="grid grid-cols-2 gap-3 lg:grid-cols-1">
                      <div className="col-span-2 lg:col-span-1">
                        <Select 
                          label="Class"
                          options={examConfig.classes.map(c => ({ label: c, value: c }))}
                          value={student.className}
                          onChange={(e) => handleUpdateStudent(student.id, 'className', e.target.value)}
                        />
                      </div>
                      <Input 
                        label="Roll No" 
                        value={student.rollNo}
                        onChange={(e) => handleUpdateStudent(student.id, 'rollNo', e.target.value)}
                        placeholder="e.g. 101"
                      />
                      <Input 
                        label="Name" 
                        value={student.name}
                        onChange={(e) => handleUpdateStudent(student.id, 'name', e.target.value)}
                        placeholder="Full Name"
                      />
                   </div>
                </div>

                {/* Marks Entry Grid */}
                <div className="flex-1">
                  <label className="text-sm font-semibold text-slate-700 mb-2 block">Subject Marks</label>
                  <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-3 sm:gap-4">
                    {examConfig.subjects.map(sub => (
                      <div key={sub.id} className="relative">
                        <span className="text-xs text-slate-500 absolute -top-5 left-0 truncate w-full" title={sub.name}>
                          {sub.name}
                        </span>
                        <input 
                          type="number" 
                          min="0"
                          max={sub.total}
                          className="w-full px-3 py-2.5 sm:py-2 border border-slate-200 rounded-lg focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500 outline-none font-mono text-center"
                          value={student.scores[sub.id] || ''}
                          onChange={(e) => handleScoreUpdate(student.id, sub.id, e.target.value)}
                          placeholder="-"
                        />
                      </div>
                    ))}
                  </div>
                </div>

                {/* Actions */}
                <div className="flex items-center justify-end lg:justify-center lg:pl-2 pt-2 lg:pt-0 border-t lg:border-t-0 border-slate-100">
                   <button 
                    onClick={() => handleDeleteStudent(student.id)}
                    className="text-slate-400 hover:text-red-500 hover:bg-red-50 transition-all p-2 rounded-lg flex items-center gap-2 lg:block"
                    title="Remove Student"
                   >
                     <Trash2 size={20} />
                   </button>
                </div>
              </div>
            </Card>
          ))}
          
          {displayStudents.length === 0 && (
              <div className="text-center py-12 bg-white rounded-xl border-2 border-dashed border-slate-200">
                <GraduationCap size={40} className="mx-auto text-slate-300 mb-3" />
                <h3 className="text-base font-medium text-slate-600">No students in {entryFilter}</h3>
                <p className="text-slate-400 mb-4 text-sm">Use "Import List" or "Add Single" to begin.</p>
              </div>
          )}
        </div>
      </div>
    );
  };

  return (
    <div className="min-h-screen bg-slate-50 font-sans text-slate-800">
      {/* Header */}
      <header className="bg-white border-b border-slate-200 sticky top-0 z-30 shadow-sm">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="bg-indigo-600 p-2 rounded-lg">
              <GraduationCap className="text-white" size={20} />
            </div>
            <div>
              <h1 className="text-lg font-bold text-slate-900 leading-tight hidden sm:block">ExamController</h1>
              <h1 className="text-lg font-bold text-slate-900 leading-tight sm:hidden">Exams</h1>
              <p className="text-xs text-slate-500 max-w-[150px] truncate">{examConfig.title}</p>
            </div>
          </div>
          
          <nav className="flex gap-1 bg-slate-100 p-1 rounded-lg">
            {[
              { id: 'setup', label: 'Setup', icon: Settings },
              { id: 'entry', label: 'Marks', icon: Users },
              { id: 'dashboard', label: 'Results', icon: LayoutDashboard },
            ].map(tab => (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id)}
                className={`flex items-center gap-2 px-3 py-1.5 rounded-md text-sm font-medium transition-all ${
                  activeTab === tab.id 
                    ? 'bg-white text-indigo-700 shadow-sm' 
                    : 'text-slate-500 hover:text-slate-900'
                }`}
              >
                <tab.icon size={18} />
                <span className="hidden md:inline">{tab.label}</span>
              </button>
            ))}
          </nav>
        </div>
      </header>

      {/* Main Content */}
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6 sm:py-8">
        {activeTab === 'dashboard' && <DashboardView />}
        {activeTab === 'setup' && <SetupView />}
        {activeTab === 'entry' && <EntryView />}
      </main>

      {/* Modals */}
      <ImportModal />

    </div>
  );
}
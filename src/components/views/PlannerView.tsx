"use client";

import { useState } from "react";
import { Calendar, Plus, Check, Clock } from "lucide-react";

const SUBJECTS = ["Mathematics", "Physics", "Chemistry", "Biology", "CS", "Economics", "History"];

interface StudyTask {
  id: string;
  subject: string;
  topic: string;
  deadline: string;
  duration: number;
  completed: boolean;
}

const SAMPLE_TASKS: StudyTask[] = [
  { id: "1", subject: "Mathematics", topic: "Integration by Parts", deadline: "2026-10-05", duration: 60, completed: false },
  { id: "2", subject: "Physics", topic: "Electromagnetic Induction", deadline: "2026-10-07", duration: 90, completed: true },
  { id: "3", subject: "Biology", topic: "Mitosis & Meiosis", deadline: "2026-10-10", duration: 45, completed: false },
];

export function PlannerView() {
  const [tasks, setTasks] = useState<StudyTask[]>(SAMPLE_TASKS);
  const [showForm, setShowForm] = useState(false);
  const [form, setForm] = useState({ subject: "Mathematics", topic: "", deadline: "", duration: 60 });

  const addTask = () => {
    if (!form.topic) return;
    const newTask: StudyTask = { id: crypto.randomUUID(), ...form, completed: false };
    setTasks([...tasks, newTask]);
    setForm({ subject: "Mathematics", topic: "", deadline: "", duration: 60 });
    setShowForm(false);
  };

  const toggleTask = (id: string) => {
    setTasks((prev) => prev.map((t) => t.id === id ? { ...t, completed: !t.completed } : t));
  };

  return (
    <div className="flex-1 overflow-y-auto px-4 py-8">
      <div className="max-w-2xl mx-auto">
        <div className="flex items-center justify-between mb-6">
          <div>
            <h1 className="text-2xl font-bold text-slate-200 flex items-center gap-2">
              <Calendar className="w-6 h-6 text-indigo-400" />
              Study Planner
            </h1>
            <p className="text-sm text-slate-500 mt-0.5">Plan your study sessions</p>
          </div>
          <button
            onClick={() => setShowForm((v) => !v)}
            className="flex items-center gap-2 px-4 py-2 bg-indigo-600 hover:bg-indigo-500 text-white rounded-lg text-sm font-medium transition-colors"
          >
            <Plus className="w-4 h-4" />
            Add Session
          </button>
        </div>

        {/* Add form */}
        {showForm && (
          <div className="mb-5 p-4 bg-slate-800 border border-slate-700 rounded-xl space-y-3 animate-fade-in">
            <select value={form.subject} onChange={(e) => setForm({ ...form, subject: e.target.value })}
              className="w-full bg-slate-700 text-slate-200 rounded-lg px-3 py-2 text-sm border border-slate-600">
              {SUBJECTS.map((s) => <option key={s}>{s}</option>)}
            </select>
            <input value={form.topic} onChange={(e) => setForm({ ...form, topic: e.target.value })}
              placeholder="Topic / chapter name"
              className="w-full bg-slate-700 text-slate-200 rounded-lg px-3 py-2 text-sm border border-slate-600 placeholder-slate-500" />
            <div className="flex gap-3">
              <input type="date" value={form.deadline} onChange={(e) => setForm({ ...form, deadline: e.target.value })}
                className="flex-1 bg-slate-700 text-slate-200 rounded-lg px-3 py-2 text-sm border border-slate-600" />
              <select value={form.duration} onChange={(e) => setForm({ ...form, duration: Number(e.target.value) })}
                className="w-32 bg-slate-700 text-slate-200 rounded-lg px-3 py-2 text-sm border border-slate-600">
                {[30, 45, 60, 90, 120].map((d) => <option key={d} value={d}>{d} min</option>)}
              </select>
            </div>
            <div className="flex gap-2">
              <button onClick={addTask} className="flex-1 py-2 bg-indigo-600 hover:bg-indigo-500 text-white rounded-lg text-sm font-medium">Save</button>
              <button onClick={() => setShowForm(false)} className="px-4 py-2 text-slate-400 hover:text-white text-sm">Cancel</button>
            </div>
          </div>
        )}

        {/* Task list */}
        <div className="space-y-2">
          {tasks.map((task) => (
            <div key={task.id} className={`p-4 rounded-xl border transition-all ${task.completed ? "bg-slate-800/50 border-slate-700 opacity-60" : "bg-slate-800 border-slate-700"}`}>
              <div className="flex items-center gap-3">
                <button
                  onClick={() => toggleTask(task.id)}
                  className={`w-5 h-5 rounded flex items-center justify-center flex-shrink-0 border-2 transition-all ${
                    task.completed ? "bg-green-600 border-green-600" : "border-slate-500 hover:border-indigo-400"
                  }`}
                  aria-label={task.completed ? "Mark incomplete" : "Mark complete"}
                >
                  {task.completed && <Check className="w-3 h-3 text-white" />}
                </button>
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2">
                    <span className={`font-medium text-sm ${task.completed ? "text-slate-500 line-through" : "text-slate-200"}`}>{task.topic}</span>
                    <span className="text-xs bg-slate-700 text-slate-400 px-2 py-0.5 rounded-full">{task.subject}</span>
                  </div>
                  <div className="flex items-center gap-3 mt-1">
                    {task.deadline && (
                      <span className="text-xs text-slate-500 flex items-center gap-1">
                        <Calendar className="w-3 h-3" />
                        {task.deadline}
                      </span>
                    )}
                    <span className="text-xs text-slate-500 flex items-center gap-1">
                      <Clock className="w-3 h-3" />
                      {task.duration} min
                    </span>
                  </div>
                </div>
              </div>
            </div>
          ))}
        </div>

        {tasks.length === 0 && (
          <div className="text-center py-16 text-slate-500">
            <Calendar className="w-10 h-10 mx-auto mb-3 opacity-30" />
            <p>No study sessions yet. Add your first one!</p>
          </div>
        )}
      </div>
    </div>
  );
}

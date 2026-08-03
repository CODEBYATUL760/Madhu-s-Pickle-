import React, { useState, useEffect } from 'react';
import { UserCheck, CalendarCheck, Wallet, Plus, Check } from 'lucide-react';
import { Employee, AttendanceRecord, SalarySlip } from '../../types/index';
import { Modal } from '../common/Modal';
import { Badge } from '../common/Badge';
import { ExportButton } from '../common/ExportButton';
import { useToast } from '../../context/ToastContext';

export const EmployeesModule: React.FC = () => {
  const { showToast } = useToast();
  const [activeTab, setActiveTab] = useState<'roster' | 'attendance' | 'salary'>('roster');
  const [employees, setEmployees] = useState<Employee[]>([]);
  const [attendance, setAttendance] = useState<AttendanceRecord[]>([]);
  const [salarySlips, setSalarySlips] = useState<SalarySlip[]>([]);

  const [isModalOpen, setIsModalOpen] = useState(false);
  const [newEmp, setNewEmp] = useState<Partial<Employee>>({
    name: '',
    role: 'Pickle Chef',
    phone: '',
    email: '',
    dailyWageOrSalary: 25000,
    salaryType: 'Monthly',
    bankAccount: '',
    ifscCode: 'SBIN0001234',
  });

  const fetchData = () => {
    Promise.all([
      fetch('/api/employees').then((r) => r.json()),
      fetch('/api/attendance').then((r) => r.json()),
      fetch('/api/salary').then((r) => r.json()),
    ])
      .then(([eData, aData, sData]) => {
        setEmployees(eData);
        setAttendance(aData);
        setSalarySlips(sData);
      })
      .catch((e) => console.error(e));
  };

  useEffect(() => {
    fetchData();
  }, []);

  const handleAddEmployee = async (e: React.FormEvent) => {
    e.preventDefault();
    await fetch('/api/employees', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        ...newEmp,
        joiningDate: new Date().toISOString().slice(0, 10),
        status: 'Active',
      }),
    });
    showToast('Employee added to roster', 'success');
    setIsModalOpen(false);
    fetchData();
  };

  const handleMarkAttendance = async (empId: string, empName: string, status: 'Present' | 'Absent') => {
    const today = new Date().toISOString().slice(0, 10);
    await fetch('/api/attendance', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify([
        {
          employeeId: empId,
          employeeName: empName,
          date: today,
          status,
          inTime: status === 'Present' ? '08:30 AM' : undefined,
          outTime: status === 'Present' ? '05:30 PM' : undefined,
        },
      ]),
    });
    showToast(`Attendance marked for ${empName}`, 'success');
    fetchData();
  };

  const handleGenerateSalary = async () => {
    const monthYear = new Date().toISOString().slice(0, 7);
    await fetch('/api/salary/generate', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ monthYear }),
    });
    showToast(`Monthly Payroll generated for ${monthYear}`, 'success');
    fetchData();
  };

  return (
    <div className="p-6 md:p-8 space-y-6 max-w-7xl mx-auto">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-black text-slate-900 dark:text-slate-100 flex items-center gap-2">
            <UserCheck className="w-7 h-7 text-amber-500" /> HR & Employee Management
          </h1>
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">Staff roster, daily clock-in register, overtime, daily rate / monthly salary payroll.</p>
        </div>

        {activeTab === 'roster' && (
          <button
            onClick={() => setIsModalOpen(true)}
            className="px-4 py-2 rounded-xl bg-amber-500 hover:bg-amber-600 text-slate-950 font-bold text-xs shadow-xs flex items-center gap-2"
          >
            <Plus className="w-4 h-4" /> Add Employee
          </button>
        )}

        {activeTab === 'salary' && (
          <button
            onClick={handleGenerateSalary}
            className="px-4 py-2 rounded-xl bg-amber-500 hover:bg-amber-600 text-slate-950 font-bold text-xs shadow-xs"
          >
            Generate Monthly Salary Slips
          </button>
        )}
      </div>

      {/* Tabs */}
      <div className="flex items-center gap-2 border-b border-slate-200 dark:border-slate-800 pb-2">
        <button
          onClick={() => setActiveTab('roster')}
          className={`px-4 py-2 rounded-xl text-xs font-bold transition-colors flex items-center gap-2 ${
            activeTab === 'roster' ? 'bg-amber-500 text-slate-950' : 'bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300'
          }`}
        >
          <UserCheck className="w-4 h-4" /> Employee Directory
        </button>

        <button
          onClick={() => setActiveTab('attendance')}
          className={`px-4 py-2 rounded-xl text-xs font-bold transition-colors flex items-center gap-2 ${
            activeTab === 'attendance' ? 'bg-amber-500 text-slate-950' : 'bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300'
          }`}
        >
          <CalendarCheck className="w-4 h-4" /> Daily Attendance Register
        </button>

        <button
          onClick={() => setActiveTab('salary')}
          className={`px-4 py-2 rounded-xl text-xs font-bold transition-colors flex items-center gap-2 ${
            activeTab === 'salary' ? 'bg-amber-500 text-slate-950' : 'bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300'
          }`}
        >
          <Wallet className="w-4 h-4" /> Salary & Payroll
        </button>
      </div>

      {/* Tab 1: Roster */}
      {activeTab === 'roster' && (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {employees.map((emp) => (
            <div key={emp.id} className="p-5 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-xs space-y-3">
              <div className="flex items-center justify-between">
                <span className="font-mono text-xs font-bold text-amber-600 dark:text-amber-400">{emp.employeeCode}</span>
                <Badge variant="success">{emp.status}</Badge>
              </div>

              <div>
                <h3 className="text-base font-extrabold text-slate-900 dark:text-slate-100">{emp.name}</h3>
                <p className="text-xs text-amber-600 dark:text-amber-400 font-semibold">{emp.role}</p>
              </div>

              <div className="text-xs text-slate-500 dark:text-slate-400 space-y-1">
                <div>Phone: {emp.phone}</div>
                <div>Salary Type: {emp.salaryType} (₹{emp.dailyWageOrSalary})</div>
                <div className="font-mono text-[10px]">Bank A/C: {emp.bankAccount || 'Not Provided'}</div>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Tab 2: Attendance */}
      {activeTab === 'attendance' && (
        <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-xs overflow-hidden">
          <div className="p-4 border-b font-bold text-xs text-slate-700 dark:text-slate-300">
            Today's Attendance Register ({new Date().toISOString().slice(0, 10)})
          </div>
          <div className="divide-y divide-slate-100 dark:divide-slate-800">
            {employees.map((emp) => {
              const todayAtt = attendance.find((a) => a.employeeId === emp.id && a.date === new Date().toISOString().slice(0, 10));
              return (
                <div key={emp.id} className="p-4 flex items-center justify-between text-xs">
                  <div>
                    <span className="font-bold text-sm text-slate-900 dark:text-slate-100 block">{emp.name}</span>
                    <span className="text-slate-500">{emp.role}</span>
                  </div>

                  <div className="flex items-center gap-2">
                    <button
                      onClick={() => handleMarkAttendance(emp.id, emp.name, 'Present')}
                      className={`px-3 py-1.5 rounded-lg font-bold transition-colors ${
                        todayAtt?.status === 'Present' ? 'bg-emerald-500 text-white' : 'bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300'
                      }`}
                    >
                      Present
                    </button>
                    <button
                      onClick={() => handleMarkAttendance(emp.id, emp.name, 'Absent')}
                      className={`px-3 py-1.5 rounded-lg font-bold transition-colors ${
                        todayAtt?.status === 'Absent' ? 'bg-red-500 text-white' : 'bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300'
                      }`}
                    >
                      Absent
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* Tab 3: Salary */}
      {activeTab === 'salary' && (
        <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-xs overflow-hidden">
          <table className="w-full text-left text-xs">
            <thead className="bg-slate-50 dark:bg-slate-800/60 text-slate-500 uppercase font-bold border-b border-slate-200 dark:border-slate-800">
              <tr>
                <th className="p-3.5">Employee</th>
                <th className="p-3.5">Month</th>
                <th className="p-3.5">Base Pay</th>
                <th className="p-3.5">Days Present</th>
                <th className="p-3.5">Net Payable</th>
                <th className="p-3.5">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
              {salarySlips.map((sal) => (
                <tr key={sal.id} className="hover:bg-slate-50 dark:hover:bg-slate-800/40">
                  <td className="p-3.5 font-bold text-slate-900 dark:text-slate-100">{sal.employeeName}</td>
                  <td className="p-3.5 text-slate-500">{sal.monthYear}</td>
                  <td className="p-3.5">₹{sal.baseSalary.toLocaleString('en-IN')}</td>
                  <td className="p-3.5 font-bold">{sal.presentDays} Days</td>
                  <td className="p-3.5 font-black text-emerald-600 dark:text-emerald-400 text-sm">₹{sal.netPayable.toLocaleString('en-IN')}</td>
                  <td className="p-3.5">
                    <Badge variant={sal.status === 'Paid' ? 'success' : 'warning'}>{sal.status}</Badge>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {/* Add Employee Modal */}
      <Modal isOpen={isModalOpen} onClose={() => setIsModalOpen(false)} title="Add New Employee">
        <form onSubmit={handleAddEmployee} className="space-y-4 text-xs">
          <div>
            <label className="block font-bold text-slate-700 dark:text-slate-300 mb-1">Employee Name</label>
            <input
              type="text"
              value={newEmp.name}
              onChange={(e) => setNewEmp({ ...newEmp, name: e.target.value })}
              className="w-full px-3 py-2 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 outline-none"
              required
            />
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block font-bold text-slate-700 dark:text-slate-300 mb-1">Designation</label>
              <select
                value={newEmp.role}
                onChange={(e) => setNewEmp({ ...newEmp, role: e.target.value as any })}
                className="w-full px-3 py-2 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 font-semibold outline-none"
              >
                <option value="Production Supervisor">Production Supervisor</option>
                <option value="Pickle Chef">Pickle Chef</option>
                <option value="Packing Specialist">Packing Specialist</option>
                <option value="Inventory Lead">Inventory Lead</option>
                <option value="Sales Executive">Sales Executive</option>
                <option value="Accountant">Accountant</option>
              </select>
            </div>
            <div>
              <label className="block font-bold text-slate-700 dark:text-slate-300 mb-1">Salary Type</label>
              <select
                value={newEmp.salaryType}
                onChange={(e) => setNewEmp({ ...newEmp, salaryType: e.target.value as any })}
                className="w-full px-3 py-2 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 font-semibold outline-none"
              >
                <option value="Monthly">Monthly Fixed</option>
                <option value="Daily Rate">Daily Rate Wage</option>
              </select>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block font-bold text-slate-700 dark:text-slate-300 mb-1">Base Salary / Rate (₹)</label>
              <input
                type="number"
                value={newEmp.dailyWageOrSalary}
                onChange={(e) => setNewEmp({ ...newEmp, dailyWageOrSalary: Number(e.target.value) })}
                className="w-full px-3 py-2 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 outline-none"
                required
              />
            </div>
            <div>
              <label className="block font-bold text-slate-700 dark:text-slate-300 mb-1">Phone Number</label>
              <input
                type="text"
                value={newEmp.phone}
                onChange={(e) => setNewEmp({ ...newEmp, phone: e.target.value })}
                className="w-full px-3 py-2 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 outline-none"
                required
              />
            </div>
          </div>

          <div className="flex justify-end gap-3 pt-4 border-t border-slate-100 dark:border-slate-800">
            <button type="button" onClick={() => setIsModalOpen(false)} className="px-4 py-2 rounded-xl bg-slate-100 dark:bg-slate-800 font-semibold">
              Cancel
            </button>
            <button type="submit" className="px-5 py-2 rounded-xl bg-amber-500 font-bold text-slate-950">
              Save Employee
            </button>
          </div>
        </form>
      </Modal>
    </div>
  );
};

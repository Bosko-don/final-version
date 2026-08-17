import React, { useState } from 'react';
import { Users, Search, Plus, QrCode, Award, X, Copy, Check, ShieldAlert, Calendar, UserCheck, AlertCircle } from 'lucide-react';
import { useLibrary } from '../../context/LibraryContext';
import { Student } from '../../types';
import { generateNextMembershipNo } from '../../utils/membership';
import { getCurrentNairobiYear } from '../../utils/dateTime';
import { DigitalLibraryCard } from '../DigitalLibraryCard';

function calculateAgeFromDob(dobString: string): number | null {
  if (!dobString) return null;
  const dob = new Date(dobString);
  if (isNaN(dob.getTime())) return null;
  const today = new Date();
  let age = today.getFullYear() - dob.getFullYear();
  const monthDiff = today.getMonth() - dob.getMonth();
  if (monthDiff < 0 || (monthDiff === 0 && today.getDate() < dob.getDate())) {
    age--;
  }
  return age;
}

export const StudentsView: React.FC = () => {
  const { students, addStudent, settings } = useLibrary();

  const [search, setSearch] = useState('');
  const [modalOpen, setModalOpen] = useState(false);
  const [digitalCardStudent, setDigitalCardStudent] = useState<Student | null>(null);
  const [copiedId, setCopiedId] = useState<string | null>(null);

  // Form State
  const [formData, setFormData] = useState({
    fullName: '',
    admissionNo: '',
    membershipNo: '',
    passportPhoto: '',
    department: 'School of Computing & Informatics',
    course: 'BSc Software Engineering',
    year: 'Year 1',
    email: '',
    phone: '',
    nationalId: '',
    dateOfBirth: '2008-05-15', // Default default example DOB
    parentGuardianName: '',
    parentGuardianPhone: '',
    parentGuardianRelationship: 'Parent/Guardian',
    parentGuardianEmail: '',
    supportingDocument: '',
    status: 'Active' as const,
  });

  const calculatedAge = calculateAgeFromDob(formData.dateOfBirth);
  const isStudentUnder18 = calculatedAge !== null && calculatedAge < 18;

  const filteredStudents = students.filter((s) => {
    const query = search.toLowerCase();
    const memNo = (s.membershipNo || '').toLowerCase();
    const admNo = (s.admissionNo || '').toLowerCase();
    const name = s.fullName.toLowerCase();
    const dept = s.department.toLowerCase();
    const natId = (s.nationalId || '').toLowerCase();
    const phone = (s.phone || '').toLowerCase();
    const guardian = (s.parentGuardianName || '').toLowerCase();

    return (
      name.includes(query) ||
      memNo.includes(query) ||
      admNo.includes(query) ||
      dept.includes(query) ||
      natId.includes(query) ||
      phone.includes(query) ||
      guardian.includes(query)
    );
  });

  const handleOpenAdd = () => {
    const yr = getCurrentNairobiYear();
    const nextMemNo = generateNextMembershipNo(students, settings, yr);
    const seq = Math.floor(100 + Math.random() * 900);
    setFormData({
      fullName: '',
      admissionNo: `ADM/${yr}/${seq}`,
      membershipNo: nextMemNo,
      passportPhoto: '',
      department: 'School of Computing & Informatics',
      course: 'BSc Software Engineering',
      year: 'Year 1',
      email: '',
      phone: '',
      nationalId: '',
      dateOfBirth: '2008-05-15',
      parentGuardianName: '',
      parentGuardianPhone: '',
      parentGuardianRelationship: 'Parent/Guardian',
      parentGuardianEmail: '',
      supportingDocument: '',
      status: 'Active',
    });
    setModalOpen(true);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.fullName.trim() || !formData.admissionNo.trim()) return;

    if (isStudentUnder18) {
      if (!formData.parentGuardianName.trim() || !formData.parentGuardianPhone.trim()) {
        alert('For students under 18, Parent/Guardian Full Name and Phone Number are required.');
        return;
      }
    }

    addStudent({
      ...formData,
      isMinor: isStudentUnder18,
    });
    setModalOpen(false);
  };

  const handleCopy = (num: string, id: string) => {
    navigator.clipboard.writeText(num);
    setCopiedId(id);
    setTimeout(() => setCopiedId(null), 2000);
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-white p-6 rounded-3xl border border-slate-200/80 shadow-xs">
        <div>
          <h1 className="text-xl font-extrabold text-slate-900 tracking-tight flex items-center gap-2">
            <Users className="w-5 h-5 text-[#0B4F8C]" />
            Student Membership Directory
          </h1>
          <p className="text-xs text-slate-500 mt-1">
            Library membership numbers, age-aware student profiles, guardian information, and printable digital cards
          </p>
        </div>

        <button
          onClick={handleOpenAdd}
          className="flex items-center gap-2 px-4 py-2.5 rounded-xl bg-[#0B4F8C] hover:bg-[#083c6c] text-white text-xs font-extrabold shadow-md transition-all shrink-0"
        >
          <Plus className="w-4 h-4" />
          <span>Register New Student</span>
        </button>
      </div>

      {/* Search Bar */}
      <div className="p-4 bg-white rounded-2xl border border-slate-200/80 shadow-xs flex flex-col sm:flex-row items-center justify-between gap-3">
        <div className="relative w-full max-w-lg">
          <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search by Membership No (RLMS/2026/001A), Admission No, Name, National ID, Phone, Guardian..."
            className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-slate-200 text-xs font-medium focus:ring-2 focus:ring-[#0B4F8C]/20 focus:border-[#0B4F8C] outline-hidden"
          />
        </div>
        <div className="text-xs font-bold text-slate-500 font-mono self-end sm:self-center">
          Total Members: <span className="text-slate-900">{students.length}</span>
        </div>
      </div>

      {/* Roster Grid / Empty State */}
      {filteredStudents.length === 0 ? (
        <div className="p-12 text-center bg-white rounded-3xl border border-slate-200/80 shadow-xs space-y-4">
          <div className="w-16 h-16 rounded-2xl bg-slate-100 text-[#0B4F8C] flex items-center justify-center mx-auto">
            <Users className="w-8 h-8" />
          </div>
          <div>
            <h3 className="text-base font-extrabold text-slate-900">No Student Records Found</h3>
            <p className="text-xs text-slate-500 mt-1 max-w-sm mx-auto">
              {search
                ? 'No students match your search criteria.'
                : 'No student accounts exist in the system yet. Register a student to assign a Library Membership Number.'}
            </p>
          </div>
          {!search && (
            <button
              onClick={handleOpenAdd}
              className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-[#0B4F8C] hover:bg-[#083c6c] text-white text-xs font-extrabold shadow-md transition-all"
            >
              <Plus className="w-4 h-4" />
              <span>Register First Student</span>
            </button>
          )}
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {filteredStudents.map((std) => {
            const memNo = std.membershipNo || std.admissionNo;
            const isCopied = copiedId === std.id;
            const age = calculateAgeFromDob(std.dateOfBirth || '');
            const isMinor = std.isMinor || (age !== null && age < 18);

            return (
              <div
                key={std.id}
                className="p-5 bg-white rounded-3xl border border-slate-200/80 shadow-xs hover:shadow-md transition-all space-y-4 flex flex-col justify-between"
              >
                <div className="space-y-3">
                  {/* Membership Number Banner Header */}
                  <div className="p-2.5 rounded-2xl bg-gradient-to-r from-slate-900 to-[#0B4F8C] text-white flex items-center justify-between">
                    <div>
                      <span className="text-[9px] font-mono text-amber-300 font-extrabold uppercase tracking-wider block">
                        Library Membership Number
                      </span>
                      <span className="font-mono text-xs font-black tracking-wider text-white">{memNo}</span>
                    </div>
                    <button
                      onClick={() => handleCopy(memNo, std.id)}
                      className="p-1.5 rounded-lg bg-white/10 hover:bg-white/20 text-white transition-colors"
                      title="Copy Membership Number"
                    >
                      {isCopied ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <Copy className="w-3.5 h-3.5" />}
                    </button>
                  </div>

                  {/* Student Main Profile Details */}
                  <div className="flex items-start justify-between gap-3 pt-1">
                    <div className="flex items-center gap-3">
                      {std.passportPhoto ? (
                        <img
                          src={std.passportPhoto}
                          alt={std.fullName}
                          className="w-12 h-12 rounded-2xl object-cover border-2 border-[#0B4F8C]/20 shadow-xs shrink-0"
                        />
                      ) : (
                        <div className="w-12 h-12 rounded-2xl bg-slate-100 text-[#0B4F8C] font-black text-base flex items-center justify-center border-2 border-[#0B4F8C]/20 shrink-0">
                          {std.fullName.charAt(0)}
                        </div>
                      )}
                      <div>
                        <div className="flex items-center gap-1.5 flex-wrap">
                          <h3 className="font-extrabold text-slate-900 text-sm leading-tight">{std.fullName}</h3>
                          {isMinor && (
                            <span className="px-1.5 py-0.5 rounded bg-amber-100 text-amber-900 font-extrabold text-[9px] border border-amber-300">
                              Under 18
                            </span>
                          )}
                        </div>
                        <p className="text-[11px] font-mono text-slate-500">Adm: {std.admissionNo}</p>
                        <p className="text-[10px] text-slate-400 font-medium">
                          {std.year} • {std.department} {age !== null ? `(${age} yrs)` : ''}
                        </p>
                      </div>
                    </div>

                    <span
                      className={`px-2 py-0.5 rounded-full text-[10px] font-extrabold shrink-0 ${
                        std.status === 'Active' ? 'bg-emerald-100 text-emerald-800' : 'bg-red-100 text-red-800'
                      }`}
                    >
                      {std.status}
                    </span>
                  </div>

                  {/* Extra info panel */}
                  <div className="p-3 bg-slate-50/80 rounded-2xl space-y-1.5 text-xs border border-slate-100">
                    <div className="flex items-center justify-between text-[11px]">
                      <span className="text-slate-500">Course / Programme:</span>
                      <span className="font-semibold text-slate-800 truncate max-w-[160px]">{std.course}</span>
                    </div>

                    {std.dateOfBirth && (
                      <div className="flex items-center justify-between text-[11px]">
                        <span className="text-slate-500">Date of Birth:</span>
                        <span className="font-mono text-slate-800">
                          {std.dateOfBirth} {age !== null ? `(Age ${age})` : ''}
                        </span>
                      </div>
                    )}

                    {isMinor && std.parentGuardianName && (
                      <div className="p-2 bg-amber-50/80 rounded-xl border border-amber-200/60 mt-1 space-y-0.5 text-[10px]">
                        <span className="font-extrabold text-amber-900 block flex items-center gap-1">
                          <UserCheck className="w-3 h-3 text-amber-700" />
                          Guardian ({std.parentGuardianRelationship || 'Parent'}):
                        </span>
                        <p className="font-semibold text-slate-800">{std.parentGuardianName}</p>
                        <p className="text-slate-600 font-mono">{std.parentGuardianPhone}</p>
                      </div>
                    )}

                    {std.nationalId && !isMinor && (
                      <div className="flex items-center justify-between text-[11px]">
                        <span className="text-slate-500">National ID:</span>
                        <span className="font-mono text-slate-800">{std.nationalId}</span>
                      </div>
                    )}

                    <div className="flex items-center justify-between text-[11px] pt-1 border-t border-slate-200/60">
                      <span className="text-slate-500">Borrowed Books:</span>
                      <span className="font-bold text-slate-900">
                        {std.booksBorrowedCount} / {settings.maxBooksPerStudent}
                      </span>
                    </div>

                    <div className="flex items-center justify-between text-[11px]">
                      <span className="text-slate-500">Outstanding Fines:</span>
                      <span className={`font-bold ${std.outstandingFines > 0 ? 'text-red-600' : 'text-emerald-600'}`}>
                        KES {std.outstandingFines.toFixed(2)}
                      </span>
                    </div>
                  </div>

                  {/* Achievements Badges */}
                  {std.achievements && std.achievements.length > 0 && (
                    <div className="flex flex-wrap gap-1">
                      {std.achievements.map((ach, idx) => (
                        <span
                          key={idx}
                          className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md bg-amber-50 text-amber-800 text-[10px] font-bold border border-amber-200/60"
                        >
                          <Award className="w-3 h-3 text-amber-600" />
                          {ach}
                        </span>
                      ))}
                    </div>
                  )}
                </div>

                <button
                  onClick={() => setDigitalCardStudent(std)}
                  className="w-full py-2.5 rounded-2xl bg-[#0B4F8C]/10 hover:bg-[#0B4F8C] text-[#0B4F8C] hover:text-white text-xs font-extrabold transition-all border border-[#0B4F8C]/20 flex items-center justify-center gap-2 mt-2"
                >
                  <QrCode className="w-4 h-4" />
                  <span>Print Digital Library Card</span>
                </button>
              </div>
            );
          })}
        </div>
      )}

      {/* Add Student Modal */}
      {modalOpen && (
        <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4 overflow-y-auto">
          <div className="w-full max-w-lg bg-white rounded-3xl shadow-2xl border border-slate-200 overflow-hidden my-8">
            <div className="px-6 py-4 bg-[#0B4F8C] text-white flex items-center justify-between">
              <div>
                <h2 className="text-sm font-bold">Register Student & Issue Membership</h2>
                <p className="text-[11px] text-blue-200">Age-aware registration & Membership ID assignment</p>
              </div>
              <button onClick={() => setModalOpen(false)} className="p-1 rounded-lg hover:bg-white/10 text-white">
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleSubmit} className="p-6 space-y-4">
              {/* Generated Membership Number Banner */}
              <div className="p-3.5 bg-amber-50 rounded-2xl border border-amber-200 flex items-center justify-between">
                <div>
                  <span className="text-[10px] font-extrabold text-amber-800 uppercase tracking-wider block">
                    Auto-Generated Membership Number
                  </span>
                  <span className="font-mono text-sm font-black text-slate-900">{formData.membershipNo}</span>
                </div>
                <span className="px-2.5 py-1 rounded-full bg-amber-200 text-amber-900 text-[10px] font-extrabold">
                  Permanent ID
                </span>
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">Full Student Name *</label>
                <input
                  type="text"
                  required
                  value={formData.fullName}
                  onChange={(e) => setFormData({ ...formData, fullName: e.target.value })}
                  placeholder="e.g. Samuel Ombaso"
                  className="w-full px-3 py-2 rounded-xl border border-slate-200 text-xs outline-hidden focus:border-[#0B4F8C]"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">University Admission No *</label>
                  <input
                    type="text"
                    required
                    value={formData.admissionNo}
                    onChange={(e) => setFormData({ ...formData, admissionNo: e.target.value })}
                    className="w-full px-3 py-2 rounded-xl border border-slate-200 text-xs font-mono font-bold outline-hidden focus:border-[#0B4F8C]"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">Date of Birth *</label>
                  <input
                    type="date"
                    required
                    value={formData.dateOfBirth}
                    onChange={(e) => setFormData({ ...formData, dateOfBirth: e.target.value })}
                    className="w-full px-3 py-2 rounded-xl border border-slate-200 text-xs font-mono outline-hidden focus:border-[#0B4F8C]"
                  />
                </div>
              </div>

              {/* Age Indicator Banner & Under-18 Adaptation */}
              {calculatedAge !== null && (
                <div
                  className={`p-3 rounded-2xl text-xs flex items-center gap-2.5 border ${
                    isStudentUnder18
                      ? 'bg-amber-50 border-amber-200 text-amber-900'
                      : 'bg-emerald-50 border-emerald-200 text-emerald-900'
                  }`}
                >
                  {isStudentUnder18 ? (
                    <AlertCircle className="w-5 h-5 text-amber-600 shrink-0" />
                  ) : (
                    <UserCheck className="w-5 h-5 text-emerald-600 shrink-0" />
                  )}
                  <div>
                    <span className="font-extrabold block">
                      Calculated Age: {calculatedAge} years old ({isStudentUnder18 ? 'Under 18 / Minor' : 'Adult'})
                    </span>
                    <span className="text-[11px] opacity-90">
                      {isStudentUnder18
                        ? 'Student is under 18 — additional guardian information is required below.'
                        : 'Student meets adult registration standards.'}
                    </span>
                  </div>
                </div>
              )}

              {/* Minor / Guardian Information Section */}
              {isStudentUnder18 ? (
                <div className="p-4 bg-amber-50/60 rounded-2xl border border-amber-200 space-y-3">
                  <div className="flex items-center gap-2 text-amber-900 font-extrabold text-xs">
                    <ShieldAlert className="w-4 h-4 text-amber-600" />
                    <span>Parent / Guardian Information (Minors)</span>
                  </div>

                  <div className="grid grid-cols-2 gap-3">
                    <div>
                      <label className="block text-[11px] font-extrabold text-slate-800 mb-1">
                        Parent / Guardian Full Name *
                      </label>
                      <input
                        type="text"
                        required={isStudentUnder18}
                        value={formData.parentGuardianName}
                        onChange={(e) => setFormData({ ...formData, parentGuardianName: e.target.value })}
                        placeholder="e.g. Mary Ombaso"
                        className="w-full px-3 py-2 rounded-xl border border-slate-200 text-xs bg-white outline-hidden focus:border-[#0B4F8C]"
                      />
                    </div>

                    <div>
                      <label className="block text-[11px] font-extrabold text-slate-800 mb-1">
                        Parent / Guardian Phone *
                      </label>
                      <input
                        type="text"
                        required={isStudentUnder18}
                        value={formData.parentGuardianPhone}
                        onChange={(e) => setFormData({ ...formData, parentGuardianPhone: e.target.value })}
                        placeholder="+254 7..."
                        className="w-full px-3 py-2 rounded-xl border border-slate-200 text-xs bg-white outline-hidden focus:border-[#0B4F8C]"
                      />
                    </div>
                  </div>

                  <div className="grid grid-cols-2 gap-3">
                    <div>
                      <label className="block text-[11px] font-bold text-slate-700 mb-1">
                        Relationship *
                      </label>
                      <select
                        value={formData.parentGuardianRelationship}
                        onChange={(e) => setFormData({ ...formData, parentGuardianRelationship: e.target.value })}
                        className="w-full px-3 py-2 rounded-xl border border-slate-200 text-xs bg-white outline-hidden focus:border-[#0B4F8C]"
                      >
                        <option value="Father">Father</option>
                        <option value="Mother">Mother</option>
                        <option value="Legal Guardian">Legal Guardian</option>
                        <option value="Sponsor">Sponsor</option>
                      </select>
                    </div>

                    <div>
                      <label className="block text-[11px] font-bold text-slate-700 mb-1">
                        Guardian Email <span className="text-slate-400 font-normal">(Optional)</span>
                      </label>
                      <input
                        type="email"
                        value={formData.parentGuardianEmail}
                        onChange={(e) => setFormData({ ...formData, parentGuardianEmail: e.target.value })}
                        placeholder="guardian@gmail.com"
                        className="w-full px-3 py-2 rounded-xl border border-slate-200 text-xs bg-white outline-hidden focus:border-[#0B4F8C]"
                      />
                    </div>
                  </div>

                  <div>
                    <label className="block text-[11px] font-bold text-slate-700 mb-1">
                      Supporting Document / ID Ref <span className="text-slate-400 font-normal">(Optional)</span>
                    </label>
                    <input
                      type="text"
                      value={formData.supportingDocument}
                      onChange={(e) => setFormData({ ...formData, supportingDocument: e.target.value })}
                      placeholder="e.g. Birth Certificate No. / Guardian National ID"
                      className="w-full px-3 py-2 rounded-xl border border-slate-200 text-xs bg-white outline-hidden focus:border-[#0B4F8C]"
                    />
                  </div>
                </div>
              ) : (
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">
                    National ID / Passport Number
                  </label>
                  <input
                    type="text"
                    value={formData.nationalId}
                    onChange={(e) => setFormData({ ...formData, nationalId: e.target.value })}
                    placeholder="e.g. 39028190"
                    className="w-full px-3 py-2 rounded-xl border border-slate-200 text-xs font-mono outline-hidden focus:border-[#0B4F8C]"
                  />
                </div>
              )}

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">Department</label>
                  <input
                    type="text"
                    value={formData.department}
                    onChange={(e) => setFormData({ ...formData, department: e.target.value })}
                    className="w-full px-3 py-2 rounded-xl border border-slate-200 text-xs outline-hidden focus:border-[#0B4F8C]"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">Academic Year</label>
                  <select
                    value={formData.year}
                    onChange={(e) => setFormData({ ...formData, year: e.target.value })}
                    className="w-full px-3 py-2 rounded-xl border border-slate-200 text-xs outline-hidden focus:border-[#0B4F8C]"
                  >
                    <option value="Year 1">Year 1</option>
                    <option value="Year 2">Year 2</option>
                    <option value="Year 3">Year 3</option>
                    <option value="Year 4">Year 4</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">Course / Programme</label>
                <input
                  type="text"
                  value={formData.course}
                  onChange={(e) => setFormData({ ...formData, course: e.target.value })}
                  className="w-full px-3 py-2 rounded-xl border border-slate-200 text-xs outline-hidden focus:border-[#0B4F8C]"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">Student Email Address</label>
                  <input
                    type="email"
                    value={formData.email}
                    onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                    placeholder="student@rysa.edu"
                    className="w-full px-3 py-2 rounded-xl border border-slate-200 text-xs outline-hidden focus:border-[#0B4F8C]"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">Student Phone Number</label>
                  <input
                    type="text"
                    value={formData.phone}
                    onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                    placeholder="+254 7..."
                    className="w-full px-3 py-2 rounded-xl border border-slate-200 text-xs outline-hidden focus:border-[#0B4F8C]"
                  />
                </div>
              </div>

              <div className="pt-3 border-t border-slate-100 flex items-center justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setModalOpen(false)}
                  className="px-4 py-2 rounded-xl text-xs font-bold text-slate-600 hover:bg-slate-100"
                >
                  Cancel
                </button>
                <button type="submit" className="px-6 py-2 rounded-xl bg-[#0B4F8C] text-white text-xs font-bold shadow-md">
                  Complete Registration & Issue Membership
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Digital Library Card Modal */}
      {digitalCardStudent && (
        <DigitalLibraryCard
          student={digitalCardStudent}
          settings={settings}
          onClose={() => setDigitalCardStudent(null)}
        />
      )}
    </div>
  );
};

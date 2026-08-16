import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAppContext } from '../context/AppContext';
import { useToast } from '../hooks/useToast';
import { userService } from '../services/index';
import { ACADEMIC_TAXONOMY, DEGREES } from '../constants/academicData';
import { GraduationCap, Building2, BookOpen, Phone, ChevronDown, Loader2 } from 'lucide-react';

export default function ProfileCompletionPage() {
  const { user, setUser } = useAppContext();
  const navigate = useNavigate();
  const toast = useToast();

  const [loading, setLoading] = useState(false);
  const [formData, setFormData] = useState({
    program: user?.program || '',
    department: user?.department || '',
    branch: user?.branch || '',
    phone: user?.phone || '',
  });

  const [departments, setDepartments] = useState([]);
  const [branches, setBranches] = useState([]);

  // Initialize dropdowns based on existing data
  useEffect(() => {
    if (formData.program && ACADEMIC_TAXONOMY[formData.program]) {
      const depts = Object.keys(ACADEMIC_TAXONOMY[formData.program]);
      setDepartments(depts);
      if (formData.department && ACADEMIC_TAXONOMY[formData.program][formData.department]) {
        setBranches(ACADEMIC_TAXONOMY[formData.program][formData.department]);
      }
    }
  }, []);

  const handleChange = (e) => {
    const { name, value } = e.target;
    
    setFormData(prev => {
      const updated = { ...prev, [name]: value };

      if (name === 'program') {
        updated.department = '';
        updated.branch = '';
        if (value && ACADEMIC_TAXONOMY[value]) {
          setDepartments(Object.keys(ACADEMIC_TAXONOMY[value]));
        } else {
          setDepartments([]);
        }
        setBranches([]);
      }

      if (name === 'department') {
        updated.branch = '';
        if (updated.program && value && ACADEMIC_TAXONOMY[updated.program][value]) {
          setBranches(ACADEMIC_TAXONOMY[updated.program][value]);
        } else {
          setBranches([]);
        }
      }

      return updated;
    });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!formData.program || !formData.department || !formData.branch || !formData.phone) {
      return toast('Please fill all the fields to continue.');
    }

    setLoading(true);
    try {
      const res = await userService.update({
        program: formData.program,
        department: formData.department,
        branch: formData.branch,
        phone: formData.phone,
      });
      setUser(res.data.data);
      toast('Profile completed successfully! Welcome to Campus Market.');
      // After completion, redirect to home
      navigate('/');
    } catch (err) {
      toast(err.response?.data?.message || 'Failed to update profile.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="flex flex-col flex-1 w-full min-h-screen bg-paper/50 justify-center items-center p-4 relative overflow-hidden">
      
      {/* Background blobs for premium feel */}
      <div className="absolute top-0 left-0 w-96 h-96 bg-moss/10 rounded-full mix-blend-multiply filter blur-3xl opacity-70 animate-blob" />
      <div className="absolute top-0 right-0 w-96 h-96 bg-amber-500/10 rounded-full mix-blend-multiply filter blur-3xl opacity-70 animate-blob animation-delay-2000" />
      <div className="absolute -bottom-8 left-20 w-96 h-96 bg-blue-500/10 rounded-full mix-blend-multiply filter blur-3xl opacity-70 animate-blob animation-delay-4000" />

      <div className="w-full max-w-md mx-auto bg-white/70 backdrop-blur-xl border border-white/50 shadow-2xl rounded-3xl p-6 sm:p-8 relative z-10">
        
        <div className="flex flex-col items-center mb-8">
          <div className="w-16 h-16 bg-moss/10 rounded-2xl flex items-center justify-center mb-4">
            <GraduationCap size={32} className="text-moss" />
          </div>
          <h1 className="font-serif text-3xl font-bold text-ink text-center">Complete Your Profile</h1>
          <p className="text-ink-soft text-sm text-center mt-2">
            Just a few academic details and your contact number to get you started.
          </p>
        </div>

        <form onSubmit={handleSubmit} className="flex flex-col gap-5">
          
          {/* Program / Degree */}
          <div className="flex flex-col gap-1.5">
            <label className="text-sm font-semibold text-ink flex items-center gap-2">
              <GraduationCap size={16} className="text-moss" /> Degree
            </label>
            <div className="relative">
              <select
                name="program"
                value={formData.program}
                onChange={handleChange}
                className="w-full pl-4 pr-10 py-3 bg-white/60 border border-ink/10 rounded-xl appearance-none outline-none focus:border-moss focus:ring-2 focus:ring-moss/20 transition-all font-medium text-ink"
                required
              >
                <option value="" disabled>Select Degree</option>
                {DEGREES.map(deg => (
                  <option key={deg} value={deg}>{deg}</option>
                ))}
              </select>
              <ChevronDown size={18} className="absolute right-4 top-1/2 -translate-y-1/2 text-ink-soft pointer-events-none" />
            </div>
          </div>

          {/* Department */}
          <div className="flex flex-col gap-1.5">
            <label className="text-sm font-semibold text-ink flex items-center gap-2">
              <Building2 size={16} className="text-moss" /> Department
            </label>
            <div className="relative">
              <select
                name="department"
                value={formData.department}
                onChange={handleChange}
                disabled={!formData.program}
                className="w-full pl-4 pr-10 py-3 bg-white/60 border border-ink/10 rounded-xl appearance-none outline-none focus:border-moss focus:ring-2 focus:ring-moss/20 transition-all font-medium text-ink disabled:opacity-50"
                required
              >
                <option value="" disabled>Select Department</option>
                {departments.map(dept => (
                  <option key={dept} value={dept}>{dept}</option>
                ))}
              </select>
              <ChevronDown size={18} className="absolute right-4 top-1/2 -translate-y-1/2 text-ink-soft pointer-events-none" />
            </div>
          </div>

          {/* Branch */}
          <div className="flex flex-col gap-1.5">
            <label className="text-sm font-semibold text-ink flex items-center gap-2">
              <BookOpen size={16} className="text-moss" /> Branch
            </label>
            <div className="relative">
              <select
                name="branch"
                value={formData.branch}
                onChange={handleChange}
                disabled={!formData.department}
                className="w-full pl-4 pr-10 py-3 bg-white/60 border border-ink/10 rounded-xl appearance-none outline-none focus:border-moss focus:ring-2 focus:ring-moss/20 transition-all font-medium text-ink disabled:opacity-50"
                required
              >
                <option value="" disabled>Select Branch</option>
                {branches.map(branch => (
                  <option key={branch} value={branch}>{branch}</option>
                ))}
              </select>
              <ChevronDown size={18} className="absolute right-4 top-1/2 -translate-y-1/2 text-ink-soft pointer-events-none" />
            </div>
          </div>

          {/* Phone Number */}
          <div className="flex flex-col gap-1.5">
            <label className="text-sm font-semibold text-ink flex items-center gap-2">
              <Phone size={16} className="text-moss" /> Phone Number
            </label>
            <input
              type="tel"
              name="phone"
              value={formData.phone}
              onChange={handleChange}
              placeholder="+91 9876543210"
              className="w-full px-4 py-3 bg-white/60 border border-ink/10 rounded-xl outline-none focus:border-moss focus:ring-2 focus:ring-moss/20 transition-all font-medium text-ink"
              required
            />
            <p className="text-xs text-ink-soft/70 mt-1 pl-1">
              Used for buyer/seller communication. Hidden until you approve requests.
            </p>
          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full py-3.5 mt-4 rounded-xl font-bold bg-moss text-paper hover:bg-[#3c5940] shadow-lg shadow-moss/20 active:scale-[0.98] transition-all flex items-center justify-center gap-2 disabled:opacity-70"
          >
            {loading ? <Loader2 size={20} className="animate-spin" /> : 'Complete Profile'}
          </button>
        </form>
      </div>
    </div>
  );
}

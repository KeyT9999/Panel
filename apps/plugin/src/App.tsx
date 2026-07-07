import { useEffect, useState } from 'react';
import { api } from './services/api';
import { exportActiveDocumentAsBlob, importImageAsLayer } from './services/photoshop';

function App() {
  const [token, setToken] = useState<string | null>(localStorage.getItem('accessToken'));
  const [user, setUser] = useState<any | null>(null);
  const [credits, setCredits] = useState<number | null>(null);
  
  // Login fields
  const [emailInput, setEmailInput] = useState('');
  const [passwordInput, setPasswordInput] = useState('');

  // Job fields
  const [prompt, setPrompt] = useState('');
  const [inputImageUrl, setInputImageUrl] = useState('');
  
  // UI States
  const [statusMsg, setStatusMsg] = useState('');
  const [errorMsg, setErrorMsg] = useState('');
  const [loading, setLoading] = useState(false);
  
  // Polling Job State
  const [job, setJob] = useState<any | null>(null);

  // Fetch profile and balance when token changes
  useEffect(() => {
    if (token) {
      fetchUserContext();
    } else {
      setUser(null);
      setCredits(null);
    }
  }, [token]);

  const fetchUserContext = async () => {
    try {
      setErrorMsg('');
      const profile = await api.getMe();
      setUser(profile);
      
      const balanceData = await api.getCredits();
      setCredits(balanceData.balance);
    } catch (err: any) {
      const msg = err.response?.data?.message || 'Không thể kết nối tới server.';
      setErrorMsg(msg);
      // If unauthorized, clear token
      if (err.response?.status === 401) {
        handleLogout();
      }
    }
  };

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!emailInput || !passwordInput) {
      setErrorMsg('Vui lòng điền đầy đủ email và mật khẩu.');
      return;
    }

    try {
      setLoading(true);
      setErrorMsg('');
      setStatusMsg('Đang đăng nhập...');
      
      const res = await api.login({ email: emailInput, password: passwordInput });
      setToken(res.accessToken);
      setStatusMsg('Đăng nhập thành công!');
    } catch (err: any) {
      const msg = err.response?.data?.message || 'Đăng nhập thất bại. Kiểm tra kết nối.';
      setErrorMsg(Array.isArray(msg) ? msg.join(', ') : msg);
    } finally {
      setLoading(false);
    }
  };

  const handleLogout = () => {
    api.logout();
    setToken(null);
    setUser(null);
    setCredits(null);
    setInputImageUrl('');
    setJob(null);
    setStatusMsg('');
  };

  const handleExportAndUpload = async () => {
    try {
      setLoading(true);
      setErrorMsg('');
      setStatusMsg('Đang xuất layer hiện tại từ Photoshop...');

      // 1. Export active document as Blob
      const blob = await exportActiveDocumentAsBlob();
      
      setStatusMsg('Đang tải ảnh lên máy chủ...');

      // 2. Upload to storage endpoint
      const uploadRes = await api.uploadImage(blob, 'photoshop-layer.png');
      setInputImageUrl(uploadRes.imageUrl);

      setStatusMsg('Tải ảnh lên thành công!');
    } catch (err: any) {
      console.error(err);
      const msg = err.response?.data?.message || err.message || 'Xuất/Tải ảnh thất bại.';
      setErrorMsg(msg);
    } finally {
      setLoading(false);
    }
  };

  const handleCreateJob = async () => {
    if (!inputImageUrl) {
      setErrorMsg('Vui lòng xuất và tải ảnh từ Photoshop trước.');
      return;
    }
    if (!prompt) {
      setErrorMsg('Vui lòng nhập prompt hướng dẫn xử lý ảnh.');
      return;
    }

    try {
      setLoading(true);
      setErrorMsg('');
      setStatusMsg('Đang khởi tạo tác vụ xử lý AI...');

      // Call create job
      const jobRes = await api.createJob({
        type: 'edit-image',
        model: 'flux',
        prompt,
        inputImageUrl,
      });

      setJob(jobRes);
      setStatusMsg('Khởi tạo tác vụ thành công! Đang xử lý...');
      
      // Update credits balance directly
      setCredits((prev) => (prev !== null ? prev - jobRes.cost : null));
      
      // Start polling
      pollJobStatus(jobRes.jobId);
    } catch (err: any) {
      const msg = err.response?.data?.message || 'Tạo tác vụ AI thất bại.';
      setErrorMsg(msg);
      setLoading(false);
    }
  };

  const pollJobStatus = async (jobId: string) => {
    const interval = setInterval(async () => {
      try {
        const jobRes = await api.getJob(jobId);
        setJob(jobRes.job);

        if (jobRes.job.status === 'completed') {
          clearInterval(interval);
          setStatusMsg('Tác vụ AI hoàn thành thành công!');
          setLoading(false);
          // Refresh credit balance
          fetchUserContext();
        } else if (jobRes.job.status === 'failed') {
          clearInterval(interval);
          setErrorMsg(jobRes.job.errorMessage || 'Tác vụ AI xử lý thất bại.');
          setLoading(false);
          fetchUserContext();
        } else {
          setStatusMsg(`Trạng thái: ${jobRes.job.status === 'processing' ? 'Đang xử lý ảnh...' : 'Đang xếp hàng...'}`);
        }
      } catch (err) {
        clearInterval(interval);
        setErrorMsg('Mất kết nối khi theo dõi tiến trình.');
        setLoading(false);
      }
    }, 1500);
  };

  const handleImportResult = async () => {
    if (!job || !job.outputImageUrl) {
      setErrorMsg('Không tìm thấy ảnh đầu ra để chèn vào Photoshop.');
      return;
    }

    try {
      setLoading(true);
      setErrorMsg('');
      setStatusMsg('Đang chèn ảnh AI vào Photoshop...');
      
      await importImageAsLayer(job.outputImageUrl);
      
      setStatusMsg('Đã chèn ảnh AI thành công dưới dạng layer mới!');
    } catch (err: any) {
      const msg = err.message || 'Lỗi khi chèn ảnh vào Photoshop.';
      setErrorMsg(msg);
    } finally {
      setLoading(false);
    }
  };

  // ---------------- Render Views ----------------

  if (!token) {
    return (
      <div className="min-h-screen bg-[#1e1e1e] text-[#dcdcdc] p-4 flex flex-col justify-center">
        <header className="mb-6 text-center">
          <h1 className="text-xl font-bold text-white flex items-center justify-center gap-1">
            ✦ AI Studio
          </h1>
          <p className="text-xs text-[#a0a0a0] mt-1">Đăng nhập tài khoản SaaS của bạn</p>
        </header>

        <form onSubmit={handleLogin} className="space-y-4 bg-[#252525] p-4 rounded-lg border border-[#3c3c3c]">
          {errorMsg && (
            <div className="bg-[#5c2222] border border-[#a83232] text-xs text-[#ff9e9e] p-2 rounded">
              {errorMsg}
            </div>
          )}

          <div>
            <label className="block text-xs font-semibold text-[#a0a0a0] mb-1">EMAIL</label>
            <input
              type="email"
              value={emailInput}
              onChange={(e) => setEmailInput(e.target.value)}
              className="w-full bg-[#181818] border border-[#3c3c3c] rounded px-3 py-1.5 text-xs text-white focus:outline-none focus:border-[#4f4f4f]"
              placeholder="user@example.com"
              disabled={loading}
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-[#a0a0a0] mb-1">MẬT KHẨU</label>
            <input
              type="password"
              value={passwordInput}
              onChange={(e) => setPasswordInput(e.target.value)}
              className="w-full bg-[#181818] border border-[#3c3c3c] rounded px-3 py-1.5 text-xs text-white focus:outline-none focus:border-[#4f4f4f]"
              placeholder="••••••••"
              disabled={loading}
            />
          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full bg-[#0e639c] hover:bg-[#1177bb] disabled:bg-[#3c3c3c] text-white font-semibold py-2 rounded text-xs transition duration-150"
          >
            {loading ? 'Đang xử lý...' : 'Đăng nhập'}
          </button>
        </form>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#1e1e1e] text-[#dcdcdc] p-4 flex flex-col">
      {/* Header */}
      <header className="mb-4 flex items-center justify-between border-b border-[#2d2d2d] pb-2">
        <div>
          <h1 className="text-sm font-bold text-white flex items-center gap-1">
            ✦ AI Studio
          </h1>
          <p className="text-[10px] text-[#a0a0a0] truncate max-w-[120px]" title={user?.email}>
            {user?.name || 'Đang tải...'}
          </p>
        </div>
        <div className="flex items-center gap-2">
          <div className="bg-[#2d2d2d] px-2 py-0.5 rounded text-[11px] font-semibold text-[#e5c158]">
            🪙 {credits !== null ? credits : '...'} CR
          </div>
          <button
            onClick={handleLogout}
            className="text-[10px] text-[#a0a0a0] hover:text-white underline"
          >
            Đăng xuất
          </button>
        </div>
      </header>

      {/* Main Content */}
      <main className="space-y-4 flex-1">
        {errorMsg && (
          <div className="bg-[#5c2222] border border-[#a83232] text-xs text-[#ff9e9e] p-2 rounded">
            {errorMsg}
          </div>
        )}

        {statusMsg && (
          <div className="bg-[#223e5c] border border-[#326aa8] text-xs text-[#9ecaff] p-2 rounded">
            💡 {statusMsg}
          </div>
        )}

        {/* Photoshop Active Layer Exporter */}
        <section className="bg-[#252525] p-3 rounded-lg border border-[#2d2d2d] space-y-2">
          <h2 className="text-xs font-semibold text-white">1. INPUT IMAGE (PHOTOSHOP)</h2>
          <button
            onClick={handleExportAndUpload}
            disabled={loading}
            className="w-full bg-[#3c3c3c] hover:bg-[#4c4c4c] disabled:bg-[#2d2d2d] text-white py-1.5 rounded text-xs transition font-semibold"
          >
            📤 Tải Document Photoshop Lên
          </button>
          {inputImageUrl && (
            <div className="flex items-center gap-2 mt-2 bg-[#181818] p-1.5 rounded border border-[#2d2d2d]">
              <div className="w-10 h-10 bg-[#2d2d2d] rounded flex items-center justify-center text-[10px] overflow-hidden">
                <img src={inputImageUrl} className="object-cover w-full h-full" alt="Input Preview" />
              </div>
              <span className="text-[10px] text-[#a0a0a0] truncate flex-1">
                Tải lên thành công!
              </span>
            </div>
          )}
        </section>

        {/* AI Prompt Input */}
        <section className="bg-[#252525] p-3 rounded-lg border border-[#2d2d2d] space-y-2">
          <h2 className="text-xs font-semibold text-white">2. AI INSTRUCTION</h2>
          <textarea
            value={prompt}
            onChange={(e) => setPrompt(e.target.value)}
            disabled={loading}
            rows={3}
            className="w-full bg-[#181818] border border-[#2d2d2d] rounded p-2 text-xs text-white focus:outline-none focus:border-[#4f4f4f] resize-none"
            placeholder="Mô tả thay đổi (ví dụ: 'Thêm hoàng hôn lãng mạn', 'Làm mịn da'...)"
          />
          <button
            onClick={handleCreateJob}
            disabled={loading || !inputImageUrl || !prompt}
            className="w-full bg-[#0e639c] hover:bg-[#1177bb] disabled:bg-[#2d2d2d] text-white py-1.5 rounded text-xs transition font-semibold"
          >
            🎨 Chạy Tác Vụ Mock AI (Cost: 2 CR)
          </button>
        </section>

        {/* Job Status & Actions */}
        {job && (
          <section className="bg-[#252525] p-3 rounded-lg border border-[#2d2d2d] space-y-3">
            <div className="flex justify-between items-center text-xs">
              <span className="font-semibold text-white">3. MOCK AI PROCESSING</span>
              <span className={`px-1.5 py-0.5 rounded text-[10px] font-bold uppercase ${
                job.status === 'completed' ? 'bg-[#225c22] text-[#9eff9e]' :
                job.status === 'failed' ? 'bg-[#5c2222] text-[#ff9e9e]' : 'bg-[#5c4022] text-[#ffe39e]'
              }`}>
                {job.status}
              </span>
            </div>

            <div className="text-[10px] text-[#a0a0a0]">
              Tác vụ ID: <span className="font-mono text-white">{job._id || job.id}</span>
            </div>

            {job.status === 'completed' && job.outputImageUrl && (
              <div className="space-y-2">
                <div className="h-32 bg-[#181818] rounded flex items-center justify-center border border-[#2d2d2d] overflow-hidden">
                  <img src={job.outputImageUrl} className="object-contain w-full h-full" alt="AI Output" />
                </div>
                <button
                  onClick={handleImportResult}
                  disabled={loading}
                  className="w-full bg-[#387b38] hover:bg-[#439643] text-white py-1.5 rounded text-xs transition font-semibold"
                >
                  📥 Chèn Kết Quả Vào Photoshop
                </button>
              </div>
            )}
          </section>
        )}
      </main>
    </div>
  );
}

export default App;

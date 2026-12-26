import { useState, useEffect } from "react";
import useAxiosPrivate from "@/hooks/useAxiosPrivate";
import { useNavigate, useLocation } from "react-router-dom";
import { Mail, Phone, MapPin, Send } from "lucide-react";
import { FaGithub, FaLinkedin } from "react-icons/fa";
export const Contact = () => {
  const [users, setUsers] = useState([]);
  const axiosPrivate = useAxiosPrivate();
  const navigate = useNavigate();
  const location = useLocation();
  useEffect(() => {
    let isMounted = true;
    const controller = new AbortController();
    const getUsers = async () => {
      try {
        const response = await axiosPrivate.post('/users/all-users', {
          signal: controller.signal
        });
        const userNames = response.data.map(user => user.username);
        //console.log(response.data);
        isMounted && setUsers(userNames);
      } catch (error: any) {
        // console.log(error);
        // navigate('/login', { state: { from: location }, replace: true })
        //console.log("GET USERS ERROR:", error); 
        // if (error?.response?.status === 401 ||
        //     error?.response?.status === 403) {
        //     navigate('/login', { state: { from: location }, replace: true });
        // }

      }
    }
    getUsers();
    return () => {
      isMounted = false;
      controller.abort();
    };

  }, []);
  return (

    // <main className="h-[calc(100vh-4em)] flex flex-col justify-center items-center">
    //   <div className="w-[95%] min-h-[80vh] h-[500px] bg-slate-200  rounded-3xl shadow-2xl flex items-center justify-center shadow-[0_20px_60px_rgba(0,0,0,0.3)]">
    //     <h1 className="text-5xl font-bold text-center text-gray-800 dark:text-gray-200">
    //       Contact Page
    //     </h1>
    //   </div>
    // </main>
    // <main className="min-h-[calc(100vh-4em)] flex flex-col justify-center items-center py-10 px-5">

    //   <h1 className="text-5xl font-bold text-gray-800 dark:text-gray-200">
    //     Contact <span className="text-green-600">Me</span>
    //   </h1>

    //   <p className="text-gray-500 mt-4 text-center">
    //     Feel free to contact me for opportunities or collaboration.
    //   </p>

    //   <section className="grid grid-cols-1 md:grid-cols-3 gap-6 w-full max-w-5xl mt-12">

    //     <a href="mailto:your-email@example.com"
    //       className="flex flex-col items-center gap-3 p-8 rounded-2xl bg-[#F0F8EC] dark:bg-slate-700 hover:shadow-lg transition">
    //       <Mail size={32} className="text-green-600" />
    //       <h2 className="font-semibold text-gray-800 dark:text-white">Email</h2>
    //       <p className="text-sm text-gray-500">your-email@example.com</p>
    //     </a>

    //     <section className="flex flex-col items-center gap-3 p-8 rounded-2xl bg-[#F0F8EC] dark:bg-slate-700">
    //       <Phone size={32} className="text-green-600" />
    //       <h2 className="font-semibold text-gray-800 dark:text-white">Phone</h2>
    //       <p className="text-sm text-gray-500">+66 XX XXX XXXX</p>
    //     </section>

    //     <section className="flex flex-col items-center gap-3 p-8 rounded-2xl bg-[#F0F8EC] dark:bg-slate-700">
    //       <MapPin size={32} className="text-green-600" />
    //       <h2 className="font-semibold text-gray-800 dark:text-white">Location</h2>
    //       <p className="text-sm text-gray-500">Bangkok, Thailand</p>
    //     </section>

    //   </section>

    //   <section className="flex gap-6 mt-10">
    //     <a href="https://github.com/your-username" target="_blank" rel="noreferrer">
    //       <FaGithub size={28} className="text-gray-700 dark:text-white hover:text-green-600" />
    //     </a>

    //     <a href="https://linkedin.com/in/your-profile" target="_blank" rel="noreferrer">
    //       <FaLinkedin size={28} className="text-gray-700 dark:text-white hover:text-green-600" />
    //     </a>
    //   </section>

    //   <p className="text-sm text-gray-400 mt-10">
    //     © 2026 Thiraporn Tee-ngoen
    //   </p>

    // </main>



    <main className="min-h-[calc(100vh-4em)] p-5 bg-[#F4F8F1] dark:bg-slate-900">

      <div className="w-full min-h-[80vh] rounded-3xl overflow-hidden bg-white dark:bg-slate-800 shadow-2xl">

        {/* Welcome Banner */}
        <section className="bg-[#B0DB9C] p-8 md:p-10">
          <div className="flex justify-between items-center">
            <div>
              <p className="text-[#36563A] text-sm font-medium">
                Contact Page
              </p>

              <h1 className="text-4xl md:text-5xl font-bold text-[#24452C] mt-2">
                Contact <span className="text-green-700">Me</span>
              </h1>

              <p className="text-[#36563A] mt-3">
                Feel free to contact me for opportunities or collaboration.
              </p>
            </div>

            <div className="hidden md:flex w-16 h-16 rounded-2xl bg-white/40 items-center justify-center text-3xl">
              🌿
            </div>
          </div>
        </section>

        {/* Contact Content */}
        <section className="p-6 md:p-12">

          {/* Contact Cards */}
          <section className="grid grid-cols-1 md:grid-cols-3 gap-6 max-w-5xl mx-auto">

            {/* Email */}
            <a
              href="mailto:your-email@example.com"
              className="flex flex-col items-center justify-center gap-3 p-8 rounded-2xl bg-[#F0F8EC] dark:bg-slate-700 border border-[#DCEBD5] dark:border-slate-600 hover:shadow-lg hover:-translate-y-1 transition-all"
            >
              <div className="w-14 h-14 rounded-full bg-[#B0DB9C]/40 flex items-center justify-center">
                <Mail size={28} className="text-green-700" />
              </div>

              <h2 className="font-bold text-lg text-gray-800 dark:text-white">
                Email
              </h2>

              <p className="text-sm text-gray-500 dark:text-gray-300 text-center break-all">
                your-email@example.com
              </p>
            </a>

            {/* Phone */}
            <a
              href="tel:+66XXXXXXXXX"
              className="flex flex-col items-center justify-center gap-3 p-8 rounded-2xl bg-[#F0F8EC] dark:bg-slate-700 border border-[#DCEBD5] dark:border-slate-600 hover:shadow-lg hover:-translate-y-1 transition-all"
            >
              <div className="w-14 h-14 rounded-full bg-[#B0DB9C]/40 flex items-center justify-center">
                <Phone size={28} className="text-green-700" />
              </div>

              <h2 className="font-bold text-lg text-gray-800 dark:text-white">
                Phone
              </h2>

              <p className="text-sm text-gray-500 dark:text-gray-300">
                +66 XX XXX XXXX
              </p>
            </a>

            {/* Location */}
            <div className="flex flex-col items-center justify-center gap-3 p-8 rounded-2xl bg-[#F0F8EC] dark:bg-slate-700 border border-[#DCEBD5] dark:border-slate-600 hover:shadow-lg hover:-translate-y-1 transition-all">
              <div className="w-14 h-14 rounded-full bg-[#B0DB9C]/40 flex items-center justify-center">
                <MapPin size={28} className="text-green-700" />
              </div>

              <h2 className="font-bold text-lg text-gray-800 dark:text-white">
                Location
              </h2>

              <p className="text-sm text-gray-500 dark:text-gray-300">
                Bangkok, Thailand
              </p>
            </div>

          </section>

          {/* Social Links */}
          <section className="flex flex-col items-center mt-12">

            <h2 className="text-xl font-bold text-gray-800 dark:text-white mb-5">
              Connect With Me
            </h2>

            <div className="flex items-center gap-5">

              <a
                href="https://github.com/your-username"
                target="_blank"
                rel="noopener noreferrer"
                className="w-12 h-12 flex items-center justify-center rounded-full bg-[#E8F4E2] dark:bg-slate-700 text-gray-700 dark:text-white hover:bg-[#B0DB9C] hover:text-green-800 transition"
              >
                <FaGithub size={25} />
              </a>

              <a
                href="https://linkedin.com/in/your-profile"
                target="_blank"
                rel="noopener noreferrer"
                className="w-12 h-12 flex items-center justify-center rounded-full bg-[#E8F4E2] dark:bg-slate-700 text-gray-700 dark:text-white hover:bg-[#B0DB9C] hover:text-green-800 transition"
              >
                <FaLinkedin size={25} />
              </a>

            </div>

          </section>

          {/* Footer */}
          <footer className="text-center mt-12 pt-6 border-t border-gray-200 dark:border-slate-700">
            <p className="text-sm text-gray-400">
              © 2026 Thiraporn Tee-ngoen. All rights reserved.
            </p>
          </footer>

        </section>
      </div>
    </main>

  );
};

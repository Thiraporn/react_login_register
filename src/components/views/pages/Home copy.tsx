import { FaGithub } from "react-icons/fa";
import { GitBranch, ExternalLink } from "lucide-react";
const repositories = [
  {
    title: "Spring Boot JWT Authentication",
    description: "Java,Spring Security,RBC, Spring Boot, MongoDB, RBAC",
    url: "https://github.com/Thiraporn/SpringBoot_AuthenWithJWTs",
  }, {
    title: "NodeJS/Express JWT Authentication ",
    description: "NodeJS, Express, JWT, MongoDB",
    url: "https://github.com/Thiraporn/expressjs_authenjwtswithmongodb",
  },
  {
    title: "React Login Register",
    description: "UI React Frontend Application",
    url: "https://github.com/Thiraporn/react_login_register",
  },
  {
    title: "Olist Service",
    description: "Spring Boot, Java, Kotlin",
    url: "https://github.com/Thiraporn/olist-service",
  },
  {
    title: "E-Commerce data Analytics",
    description: "Python,ETL,SQL",
    url: "https://github.com/Thiraporn/olist_e_commerce",
  },
  {
    title: "G-Coffee Analytics",
    description: "Python,ETL, PostgreSQL",
    url: "https://github.com/Thiraporn/G-CoffeeShop-Analytics-Platform",
  },
  {
    title: "Batch ProcessingProjects",
    description: "Spring Batch, Java, spring Boot, SQL",
    url: "https://github.com/Thiraporn/batch-assignment",
  },
  {
    title: "CI/CD Pipeline Projects",
    description: "API,Microservices,AWS EC2,docker hub, Jenkins, GitHub Actions",
    url: "https://github.com/Thiraporn/olist-service/tree/DEV-AWS-DEPLOY",
  },
  {
    title: "Other Projects",
    description: "Explore more projects on GitHub",
    url: "https://github.com/Thiraporn",
  },
];
export const Home = () => {
  const persist = JSON.parse(localStorage.getItem("persist") || "false");
  console.log("persist  in Home =", persist);
  return (
    // <main className="bg-slate-200 dark:bg-slate-800 h-[calc(100vh-4em)] flex flex-col justify-center items-center">
    //   <h1 className="text-5xl font-bold text-center text-gray-800 dark:text-gray-200">
    //     Home
    //   </h1>
    // </main>


    <main className="min-h-[calc(100vh-4em)] p-5
      bg-[#F4F8F1] dark:bg-slate-900">

      <div className="w-full min-h-[80vh] rounded-3xl
        overflow-hidden bg-[#F4F8F1]
        dark:bg-slate-800 shadow-2xl">

        {/* Welcome Banner */}
        <section className="bg-[#B0DB9C] p-8 md:p-10">
          <div className="flex justify-between items-center">
            <div>
              <p className="text-[#36563A] text-sm font-medium">
                Dashboard Overview
              </p>

              <h1 className="text-4xl md:text-5xl font-bold
                text-[#24452C] mt-2">
                Welcome back!
              </h1>

              <p className="text-[#36563A] mt-3">
                Here's what's happening with your workspace today.
              </p>
            </div>

            <div className="hidden md:flex w-16 h-16
              rounded-2xl bg-white/40 items-center
              justify-center text-3xl">
              🌿
            </div>
          </div>
        </section>

        {/* Dashboard Content */}
        <section className="p-6 md:p-8 space-y-6">

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">

            {repositories.map((repo, index) => (
              <a
                key={index}
                href={repo.url}
                target="_blank"
                rel="noopener noreferrer"
                className="bg-white dark:bg-slate-700 rounded-2xl
        p-6 shadow-md border border-[#DCE8D5]
        hover:shadow-xl hover:-translate-y-1 transition-all"
              >
                <FaGithub size={32} className="text-[#365D35]" />

                <h3 className="font-bold text-lg mt-4
        text-[#24452C] dark:text-white">
                  {repo.title}
                </h3>

                <p className="text-sm text-gray-500 mt-2">
                  {repo.description}
                </p>

                <div className="flex items-center gap-2 mt-4
        text-[#548B48] text-sm font-semibold">
                  View Repository
                  <ExternalLink size={15} />
                </div>

              </a>
            ))}

          </div>

        </section>
      </div>
    </main>
  );



};

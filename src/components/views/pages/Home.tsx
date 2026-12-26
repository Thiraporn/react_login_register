
import { FaGithub } from "react-icons/fa";
import {
  ExternalLink,
  Server,
  Monitor,
  Database,
  GitBranch,
} from "lucide-react";

const projectCategories = [
  {
    title: "Backend Development",
    description: "Backend systems, REST APIs, authentication and batch processing.",
    icon: Server,
    projects: [
      {
        title: "Spring Boot JWT Authentication",
        description: "Java, Spring Boot, Spring Security, JWT, MongoDB, RBAC",
        url: "https://github.com/Thiraporn/SpringBoot_AuthenWithJWTs",
      },
      {
        title: "NodeJS / Express JWT Authentication",
        description: "NodeJS, Express, JWT, MongoDB",
        url: "https://github.com/Thiraporn/expressjs_authenjwtswithmongodb",
      },
      {
        title: "Olist Service",
        description: "Spring Boot, Java, Kotlin",
        url: "https://github.com/Thiraporn/olist-service",
      },
      {
        title: "Batch Processing Projects",
        description: "Spring Batch, Java, Spring Boot, SQL",
        url: "https://github.com/Thiraporn/batch-assignment",
      },
      {
        title: "CI/CD Pipeline Projects",
        description: "Microservices, AWS EC2, Docker Hub, Jenkins, GitHub Actions",
        url: "https://github.com/Thiraporn/olist-service/tree/DEV-AWS-DEPLOY",
      },
    ],
  },
  {
    title: "Frontend Development",
    description: "User interfaces and frontend application development.",
    icon: Monitor,
    projects: [
      {
        title: "React Login Register",
        description: "React, Frontend UI, Login and Registration",
        url: "https://github.com/Thiraporn/react_login_register",
      },
    ],
  },
  {
    title: "Data Analytics",
    description: "Data analysis, ETL pipelines, SQL and database solutions.",
    icon: Database,
    projects: [
      {
        title: "E-Commerce Data Analytics",
        description: "Python, ETL, SQL",
        url: "https://github.com/Thiraporn/olist_e_commerce",
      },
      {
        title: "G-Coffee Analytics",
        description: "Python, ETL, PostgreSQL",
        url: "https://github.com/Thiraporn/G-CoffeeShop-Analytics-Platform",
      },
    ],
  },
];

export const Home = () => {
  const persist = JSON.parse(
    localStorage.getItem("persist") || "false"
  );

  console.log("persist in Home =", persist);

  return (
    <main className="min-h-[calc(100vh-4em)] p-5 bg-[#F4F8F1] dark:bg-slate-900">

      <div className="w-full min-h-[80vh] rounded-3xl overflow-hidden bg-[#F4F8F1] dark:bg-slate-800 shadow-2xl">

        {/* Welcome Banner */}
        <section className="bg-[#B0DB9C] p-8 md:p-10">
          <div className="flex justify-between items-center">
            <div>
              <p className="text-[#36563A] text-sm font-medium">
                Portfolio Overview
              </p>

              <h1 className="text-4xl md:text-5xl font-bold text-[#24452C] mt-2">
                Welcome to My Portfolio!
              </h1>

              <p className="text-[#36563A] mt-3">
                Explore my projects and technical skills.
              </p>
            </div>

            <div className="hidden md:flex w-16 h-16 rounded-2xl bg-white/40 items-center justify-center text-3xl">
              🌿
            </div>
          </div>
        </section>

        {/* Project Categories */}
        <section className="p-6 md:p-8 space-y-10">

          {projectCategories.map((category) => {
            const CategoryIcon = category.icon;

            return (
              <div key={category.title}>

                {/* Category Header */}
                <div className="flex items-center gap-3 mb-5">

                  <div className="w-11 h-11 rounded-xl bg-[#B0DB9C]/40 flex items-center justify-center text-[#365D35]">
                    <CategoryIcon size={24} />
                  </div>

                  <div>
                    <h2 className="text-xl md:text-2xl font-bold text-[#24452C] dark:text-white">
                      {category.title}
                    </h2>

                    <p className="text-sm text-gray-500 dark:text-gray-400">
                      {category.description}
                    </p>
                  </div>

                  <span className="ml-auto text-sm font-semibold text-[#548B48] bg-[#B0DB9C]/30 px-3 py-1 rounded-full">
                    {category.projects.length} Projects
                  </span>

                </div>

                {/* Project Cards */}
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">

                  {category.projects.map((project) => (
                    <a
                      key={project.title}
                      href={project.url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="group bg-white dark:bg-slate-700 rounded-2xl p-6 shadow-md border border-[#DCE8D5] dark:border-slate-600 hover:shadow-xl hover:-translate-y-1 transition-all duration-300"
                    >

                      <div className="flex justify-between items-center">
                        <FaGithub
                          size={32}
                          className="text-[#365D35] dark:text-[#B0DB9C]"
                        />

                        <ExternalLink
                          size={18}
                          className="text-gray-400 group-hover:text-[#548B48] transition-colors"
                        />
                      </div>

                      <h3 className="font-bold text-lg mt-5 text-[#24452C] dark:text-white">
                        {project.title}
                      </h3>

                      <p className="text-sm text-gray-500 dark:text-gray-300 mt-2 leading-relaxed">
                        {project.description}
                      </p>

                      <div className="flex items-center gap-2 mt-5 text-[#548B48] text-sm font-semibold">
                        View Repository
                        <GitBranch size={15} />
                      </div>

                    </a>
                  ))}

                </div>
              </div>
            );
          })}

          {/* Other Projects */}
          <div className="border-t border-[#DCE8D5] dark:border-slate-600 pt-6">
            <a
              href="https://github.com/Thiraporn"
              target="_blank"
              rel="noopener noreferrer"
              className="flex items-center justify-center gap-3 p-5 rounded-2xl bg-[#B0DB9C]/30 hover:bg-[#B0DB9C]/50 transition-all text-[#365D35] font-bold"
            >
              <FaGithub size={24} />
              Explore More Projects on GitHub
              <ExternalLink size={16} />
            </a>
          </div>

        </section>
      </div>
    </main>
  );
};

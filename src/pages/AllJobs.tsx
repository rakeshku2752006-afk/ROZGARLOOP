import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import PublicSkillsFeed from "@/components/PublicSkillsFeed";

const AllJobs = () => {
  return (
    <div className="min-h-screen">
      <Navbar />
      <div className="pt-20">
        <PublicSkillsFeed
          limit={200}
          showViewAll={false}
          title="All Posted Jobs"
          subtitle="Browse every live skill listing on ROJGAR LOOP. Search, filter and connect."
        />
      </div>
      <Footer />
    </div>
  );
};

export default AllJobs;

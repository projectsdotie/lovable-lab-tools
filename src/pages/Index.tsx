import { Header } from "@/components/Header";
import { Sidebar } from "@/components/Sidebar";
import { ProjectPreview } from "@/components/ProjectPreview";
import {
  SplitPanel,
  PanelSidebar,
  PanelContent,
  PanelToggle,
} from "@/components/ui/SplitPanel";

const Index = () => {
  return (
    <div className="flex-1 flex flex-col bg-background antialiased">
      <Header />

      <main id="main-content" className="flex-1 flex overflow-hidden">
        <SplitPanel defaultSidebarWidth="24rem">
          <PanelToggle />

          <PanelSidebar>
            <Sidebar />
          </PanelSidebar>

          <PanelContent>
            <ProjectPreview />
          </PanelContent>
        </SplitPanel>
      </main>
    </div>
  );
};

export default Index;

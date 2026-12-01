import PageTemplete from "@scspace-client/Components/molecules/page/PageTemplete";
import ManageAccessLog from "@scspace-client/Components/pages/Administration/AccessLog";

export default function SpacePage() {
  return (
    <PageTemplete
      title={["운영", "접속기록"]}
      subtitle={["Administration", "AccessLog"]}
    >
      <ManageAccessLog />
    </PageTemplete>
  );
}

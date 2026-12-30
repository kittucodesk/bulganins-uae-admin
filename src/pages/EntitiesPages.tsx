import EntityCrudPage, { Badge } from "../components/EntityCrudPage";

export function DevelopersPage() {
  return (
    <EntityCrudPage
      title="Developers"
      subtitle="Manage master developers synced from PropertyAster or added manually."
      endpoint="/api/admin/developers"
      singularLabel="Developer"
      columns={[
        {
          label: "Developer",
          render: (d) => (
            <div>
              <div className="font-semibold text-[#1D2025]">{d.name}</div>
              <div className="text-[11px] text-[#69717A]">{d.tier ?? "-"}</div>
            </div>
          ),
        },
        { label: "Starting Price", render: (d) => d.startingPrice ?? "-" },
        {
          label: "Linked",
          render: (d) => `${d._count?.offPlanProjects ?? 0} projects · ${d._count?.properties ?? 0} props`,
        },
        {
          label: "Status",
          render: (d) => <Badge tone={d.isPublished ? "success" : "neutral"}>{d.isPublished ? "Published" : "Hidden"}</Badge>,
        },
      ]}
      fields={[
        { key: "name", label: "Name", type: "text", required: true },
        { key: "tier", label: "Tier", type: "text", placeholder: "Master Developer" },
        { key: "logo", label: "Logo Image", type: "image", uploadFolder: "developers", fullWidth: true },
        { key: "logoText", label: "Logo Initial", type: "text", placeholder: "E" },
        { key: "website", label: "Website", type: "text" },
        { key: "startingPrice", label: "Starting Price", type: "text", placeholder: "AED 1.8M" },
        { key: "contactEmail", label: "Contact Email", type: "email" },
        { key: "contactPhone", label: "Contact Phone", type: "text" },
        { key: "specialty", label: "Specialty", type: "textarea", fullWidth: true },
        { key: "description", label: "Description", type: "textarea", fullWidth: true },
        { key: "seoTitle", label: "SEO Title", type: "text" },
        { key: "seoDescription", label: "SEO Description", type: "text" },
        { key: "isFeatured", label: "Featured Developer", type: "checkbox", defaultValue: false },
        { key: "isPublished", label: "Published", type: "checkbox", defaultValue: true },
      ]}
    />
  );
}

export function AreasPage() {
  return (
    <EntityCrudPage
      title="Areas & Communities"
      subtitle="Manage UAE neighborhoods, market stats, coordinates, and SEO metadata."
      endpoint="/api/admin/areas"
      singularLabel="Area"
      columns={[
        {
          label: "Area",
          render: (a) => (
            <div>
              <div className="font-semibold text-[#1D2025]">{a.name}</div>
              <div className="text-[11px] text-[#69717A]">{a.city}, {a.emirate}</div>
            </div>
          ),
        },
        { label: "Avg Price / Yield", render: (a) => `${a.avgPrice ?? "-"} / ${a.avgYield ?? "-"}` },
        {
          label: "Linked",
          render: (a) => `${a._count?.properties ?? 0} props · ${a._count?.offPlanProjects ?? 0} projects`,
        },
        {
          label: "Status",
          render: (a) => <Badge tone={a.status === "published" ? "success" : "warning"}>{a.status}</Badge>,
        },
      ]}
      fields={[
        { key: "name", label: "Area Name", type: "text", required: true },
        {
          key: "emirate",
          label: "Emirate",
          type: "select",
          defaultValue: "Dubai",
          options: ["Dubai", "Abu Dhabi", "Sharjah", "Ajman", "Ras Al Khaimah", "Fujairah", "Umm Al Quwain"].map((e) => ({ label: e, value: e })),
        },
        { key: "city", label: "City", type: "text", defaultValue: "Dubai" },
        {
          key: "status",
          label: "Status",
          type: "select",
          defaultValue: "published",
          options: [
            { label: "Published", value: "published" },
            { label: "Draft", value: "draft" },
            { label: "Archived", value: "archived" },
          ],
        },
        { key: "avgPrice", label: "Avg Property Price", type: "text", placeholder: "AED 3,100/sq.ft" },
        { key: "avgRent", label: "Avg Rental Price", type: "text" },
        { key: "avgYield", label: "Avg Yield", type: "text", placeholder: "7.8%" },
        { key: "bannerImage", label: "Banner Image", type: "image", uploadFolder: "areas", fullWidth: true },
        { key: "shortDesc", label: "Short Description", type: "textarea", fullWidth: true },
        { key: "description", label: "Full Area Guide", type: "textarea", fullWidth: true },
        { key: "seoTitle", label: "SEO Title", type: "text" },
        { key: "seoDescription", label: "SEO Description", type: "text" },
        { key: "isFeatured", label: "Featured Area", type: "checkbox", defaultValue: false },
      ]}
    />
  );
}

export function AgentsPage() {
  return (
    <EntityCrudPage
      title="Agents"
      subtitle="Manage listing agents, RERA/ORN numbers, WhatsApp contacts, and specializations."
      endpoint="/api/admin/agents"
      singularLabel="Agent"
      searchEnabled={false}
      columns={[
        {
          label: "Agent",
          render: (a) => (
            <div>
              <div className="font-semibold text-[#1D2025]">{a.name}</div>
              <div className="text-[11px] text-[#69717A]">{a.designation ?? "-"}</div>
            </div>
          ),
        },
        { label: "Contact", render: (a) => a.phone ?? a.email ?? "-" },
        { label: "RERA / BRN", render: (a) => a.reraNumber ?? "-" },
        {
          label: "Status",
          render: (a) => <Badge tone={a.isPublished ? "success" : "neutral"}>{a.isPublished ? "Published" : "Hidden"}</Badge>,
        },
      ]}
      fields={[
        { key: "name", label: "Full Name", type: "text", required: true },
        { key: "designation", label: "Designation", type: "text" },
        { key: "email", label: "Email", type: "email" },
        { key: "phone", label: "Phone", type: "text" },
        { key: "whatsapp", label: "WhatsApp", type: "text" },
        { key: "reraNumber", label: "RERA / BRN Number", type: "text" },
        { key: "ornNumber", label: "ORN Number", type: "text" },
        { key: "profileImage", label: "Profile Image", type: "image", uploadFolder: "agents", fullWidth: true },
        { key: "specialization", label: "Specialization", type: "text", fullWidth: true },
        { key: "languages", label: "Languages (comma-separated)", type: "csv", fullWidth: true, placeholder: "English, Arabic, Russian" },
        { key: "description", label: "Bio", type: "textarea", fullWidth: true },
        { key: "displayOrder", label: "Display Order", type: "number", defaultValue: 0 },
        { key: "isFeatured", label: "Featured Agent", type: "checkbox", defaultValue: false },
        { key: "isPublished", label: "Published", type: "checkbox", defaultValue: true },
      ]}
    />
  );
}

export function TeamPage() {
  return (
    <EntityCrudPage
      title="Internal Team"
      subtitle="Manage Bulganins leadership and internal team members shown on /our-team."
      endpoint="/api/admin/team"
      singularLabel="Team Member"
      searchEnabled={false}
      columns={[
        {
          label: "Member",
          render: (t) => (
            <div>
              <div className="font-semibold text-[#1D2025]">{t.name}</div>
              <div className="text-[11px] text-[#69717A]">{t.designation}</div>
            </div>
          ),
        },
        { label: "Department", render: (t) => t.department ?? "-" },
        { label: "License", render: (t) => t.licenseNumber ?? "-" },
        {
          label: "Status",
          render: (t) => <Badge tone={t.isActive ? "success" : "neutral"}>{t.isActive ? "Active" : "Inactive"}</Badge>,
        },
      ]}
      fields={[
        { key: "name", label: "Full Name", type: "text", required: true },
        { key: "designation", label: "Designation", type: "text", required: true },
        { key: "department", label: "Department", type: "text" },
        { key: "licenseNumber", label: "License / BRN", type: "text" },
        { key: "email", label: "Email", type: "email" },
        { key: "phone", label: "Phone", type: "text" },
        { key: "profileImage", label: "Profile Image", type: "image", uploadFolder: "team", fullWidth: true },
        { key: "experience", label: "Experience", type: "text", placeholder: "12+ Years" },
        { key: "specialization", label: "Specialization", type: "text", fullWidth: true },
        { key: "languages", label: "Languages (comma-separated)", type: "csv", fullWidth: true },
        { key: "bio", label: "Bio", type: "textarea", fullWidth: true },
        { key: "displayOrder", label: "Display Order", type: "number", defaultValue: 0 },
        { key: "isActive", label: "Active", type: "checkbox", defaultValue: true },
      ]}
    />
  );
}

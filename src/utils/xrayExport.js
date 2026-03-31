import { LEVELS } from "../constants";

const TYPE_MAP = {
  positive: "POSITIVE",
  negative: "NEGATIVE",
  edge: "OTHER",
};

const LEVEL_LABELS = {
  unit: "Unit Test",
  integration: "Integration Test",
  system: "System Test",
  acceptance: "Acceptance Test",
  regression: "Regression Test",
};

export const exportToXray = (plan, projectType) => {
  const tests = [];

  LEVELS.forEach(({ key }) => {
    const section = plan[key];
    if (!section?.cases?.length) return;

    section.cases.forEach((c) => {
      const steps = (c.steps || []).map((step, i) => ({
        index: i + 1,
        step: step,
        data: i === 0 ? (c.test_data || "") : "",
        result: i === c.steps.length - 1 ? c.expected : "",
      }));

      tests.push({
        testtype: "Manual",
        fields: {
          summary: `[${c.id}] ${c.title}`,
          description: c.objective || "",
          labels: [
            LEVEL_LABELS[key] || key,
            projectType,
            c.type || "positive",
          ],
          priority: {
            name: c.type === "negative" ? "High" : c.type === "edge" ? "Medium" : "Normal",
          },
          customFields: [
            {
              id: "Test Type",
              value: TYPE_MAP[c.type] || "POSITIVE",
            },
            {
              id: "Test Level",
              value: LEVEL_LABELS[key] || key,
            },
          ],
        },
        steps: steps,
      });
    });
  });

  const xrayPayload = {
    tests: tests,
  };

  const blob = new Blob([JSON.stringify(xrayPayload, null, 2)], { type: "application/json" });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = `xray-import-${Date.now()}.json`;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
};

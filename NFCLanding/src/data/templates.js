export const SITE_TEMPLATES = [
  {
    id: "gastronomia",
    name: "Gastronomía",
    description: "Cafés, restaurantes, bares y casas de comida.",
    theme: "cafe",
    labels: {
      catalog: "Menú",
      catalogHint: "Productos y precios",
      catalogAction: "Ver menú",
      promos: "Promos de hoy",
    },
  },
  {
    id: "educacion",
    name: "Educación",
    description: "Institutos, academias y cursos.",
    theme: "academia",
    labels: {
      catalog: "Cursos",
      catalogHint: "Catálogo y duración",
      catalogAction: "Ver cursos",
      promos: "Inscripción abierta",
    },
  },
  {
    id: "servicios",
    name: "Servicios",
    description: "Estudios, consultorios y negocios de servicios.",
    theme: "servicios",
    labels: {
      catalog: "Servicios",
      catalogHint: "Prestaciones y precios",
      catalogAction: "Ver servicios",
      promos: "Beneficios",
    },
  },
];

export const DEFAULT_TEMPLATE_ID = "gastronomia";

export function getTemplate(templateId) {
  return (
    SITE_TEMPLATES.find((template) => template.id === templateId) ||
    SITE_TEMPLATES[0]
  );
}

export function templateTheme(templateId) {
  return getTemplate(templateId).theme;
}

function defaultActions(template, business) {
  const labels = template.labels;
  return [
    {
      type: "whatsapp",
      label: "WhatsApp",
      hint: "Escribinos",
      visible: true,
    },
    {
      type: "instagram",
      label: "Instagram",
      hint: business.instagram ? `@${business.instagram}` : "Nuestro perfil",
      visible: true,
    },
    {
      type: "review",
      label: "Dejar reseña",
      hint: "Google",
      visible: true,
    },
    {
      type: "menu",
      label: labels.catalogAction,
      hint: labels.catalogHint,
      visible: true,
    },
    {
      type: "location",
      label: "Cómo llegar",
      hint: business.address || "Ubicación",
      visible: true,
    },
    {
      type: "call",
      label: "Llamar",
      hint: business.phone || "Teléfono",
      visible: true,
    },
  ];
}

export function createSiteConfig(templateId, business = {}) {
  const template = getTemplate(templateId);
  const labels = template.labels;

  return {
    template: template.id,
    logoUrl: "",
    heroImage: "",
    hideBrand: false,
    sections: {
      hero: { visible: true, title: "", subtitle: "" },
      actions: { visible: true, title: "Accesos rápidos" },
      catalog: {
        visible: true,
        title: labels.catalog,
        hint: labels.catalogHint,
      },
      promos: { visible: true, title: labels.promos },
      testimonials: {
        visible: true,
        title: "Experiencias de clientes",
      },
      location: { visible: true, title: "Dónde encontrarnos" },
      cta: {
        visible: true,
        title: "¿Listo para visitarnos?",
        text: business.description || "",
        buttonLabel: "Escribinos por WhatsApp",
        buttonHref: "",
      },
      footer: { visible: true, text: business.description || "" },
    },
    actions: defaultActions(template, business),
  };
}

function mergeSection(defaultValue, stored) {
  if (!stored || typeof stored !== "object") return { ...defaultValue };
  return { ...defaultValue, ...stored };
}

export function normalizeSite(site, business = {}) {
  const templateId = site?.template || DEFAULT_TEMPLATE_ID;
  const base = createSiteConfig(templateId, business);
  if (!site || typeof site !== "object") return base;

  const sections = {};
  Object.keys(base.sections).forEach((key) => {
    sections[key] = mergeSection(base.sections[key], site.sections?.[key]);
  });

  const storedActions = Array.isArray(site.actions) ? site.actions : [];
  const actions = base.actions.map((action) => {
    const stored = storedActions.find((item) => item.type === action.type);
    return stored ? { ...action, ...stored, type: action.type } : action;
  });

  storedActions.forEach((stored) => {
    if (!actions.some((action) => action.type === stored.type)) {
      actions.push({ ...stored, visible: stored.visible !== false });
    }
  });

  return {
    ...base,
    ...site,
    template: templateId,
    sections,
    actions,
  };
}

export function applyTemplateToSite(site, templateId) {
  const currentTemplate = getTemplate(site.template);
  const nextTemplate = getTemplate(templateId);

  const replaceIfDefault = (value, previous, next) =>
    !value || value === previous ? next : value;

  return {
    ...site,
    template: nextTemplate.id,
    sections: {
      ...site.sections,
      catalog: {
        ...site.sections.catalog,
        title: replaceIfDefault(
          site.sections.catalog?.title,
          currentTemplate.labels.catalog,
          nextTemplate.labels.catalog
        ),
        hint: replaceIfDefault(
          site.sections.catalog?.hint,
          currentTemplate.labels.catalogHint,
          nextTemplate.labels.catalogHint
        ),
      },
      promos: {
        ...site.sections.promos,
        title: replaceIfDefault(
          site.sections.promos?.title,
          currentTemplate.labels.promos,
          nextTemplate.labels.promos
        ),
      },
    },
    actions: site.actions.map((action) => {
      if (action.type !== "menu") return action;
      const previous = currentTemplate.labels;
      return {
        ...action,
        label: replaceIfDefault(
          action.label,
          previous.catalogAction,
          nextTemplate.labels.catalogAction
        ),
        hint: replaceIfDefault(
          action.hint,
          previous.catalogHint,
          nextTemplate.labels.catalogHint
        ),
      };
    }),
  };
}

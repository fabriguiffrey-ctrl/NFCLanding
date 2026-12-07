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
      catalogCta: "",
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
      catalogCta: "Inscribirse a este curso",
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
      catalogCta: "",
      promos: "Beneficios",
    },
  },
];

export const DEFAULT_TEMPLATE_ID = "gastronomia";

export const STYLE_FONT_OPTIONS = [
  { id: "poppins", label: "Poppins" },
  { id: "lato", label: "Lato" },
  { id: "lora", label: "Lora" },
  { id: "space", label: "Space Grotesk" },
];

export const STYLE_FONT_STACKS = {
  poppins: '"Poppins", Arial, sans-serif',
  lato: '"Lato", Arial, sans-serif',
  lora: '"Lora", Georgia, serif',
  space: '"Space Grotesk", Arial, sans-serif',
};

export const STYLE_SHADOW_STACKS = {
  cafe: "0 30px 70px rgba(58, 35, 22, 0.18)",
  academia: "0 30px 70px rgba(36, 38, 74, 0.16)",
  flat: "none",
  deep: "0 36px 90px rgba(20, 20, 40, 0.28)",
};

export const STYLE_PRESETS = {
  original: {
    id: "original",
    label: "Original",
    fontDisplay: "poppins",
    fontBody: "poppins",
    radius: 28,
    spacing: 1,
    surface: "#fffdf9",
    canvas: "#f6f0e7",
    shadow: "cafe",
  },
  academia: {
    id: "academia",
    label: "Académico",
    fontDisplay: "space",
    fontBody: "lato",
    radius: 28,
    spacing: 1,
    surface: "#ffffff",
    canvas: "#f4f5fb",
    shadow: "academia",
  },
  clasico: {
    id: "clasico",
    label: "Clásico",
    fontDisplay: "space",
    fontBody: "lato",
    radius: 28,
    spacing: 1,
    surface: "#fffdf9",
    canvas: "#f4f7f2",
    shadow: "cafe",
  },
  minimal: {
    id: "minimal",
    label: "Minimal",
    fontDisplay: "poppins",
    fontBody: "poppins",
    radius: 8,
    spacing: 0.85,
    surface: "#ffffff",
    canvas: "#f4f5f7",
    shadow: "flat",
  },
};

const TEMPLATE_STYLE = {
  gastronomia: "original",
  educacion: "academia",
  servicios: "clasico",
};

const STYLE_TOKENS = [
  "fontDisplay",
  "fontBody",
  "radius",
  "spacing",
  "surface",
  "canvas",
  "shadow",
];

function styleTokens(preset) {
  const tokens = {};
  STYLE_TOKENS.forEach((key) => {
    tokens[key] = preset[key];
  });
  return tokens;
}

export function styleForTemplate(templateId) {
  const presetId = TEMPLATE_STYLE[templateId] || "original";
  const preset = STYLE_PRESETS[presetId] || STYLE_PRESETS.original;
  return { preset: preset.id, ...styleTokens(preset) };
}

function normalizeStyle(style, templateId) {
  const fallback = styleForTemplate(templateId);
  if (!style || typeof style !== "object") return fallback;

  const presetId = Object.hasOwn(STYLE_PRESETS, style.preset)
    ? style.preset
    : fallback.preset;
  const preset = STYLE_PRESETS[presetId];
  const result = { preset: preset.id, ...styleTokens(preset) };

  STYLE_TOKENS.forEach((key) => {
    if (style[key] !== undefined) result[key] = style[key];
  });

  if (!Object.hasOwn(STYLE_FONT_STACKS, result.fontDisplay)) {
    result.fontDisplay = preset.fontDisplay;
  }
  if (!Object.hasOwn(STYLE_FONT_STACKS, result.fontBody)) {
    result.fontBody = preset.fontBody;
  }
  if (!Object.hasOwn(STYLE_SHADOW_STACKS, result.shadow)) {
    result.shadow = preset.shadow;
  }
  if (!Number.isFinite(result.radius)) result.radius = preset.radius;
  if (!Number.isFinite(result.spacing)) result.spacing = preset.spacing;
  if (typeof result.surface !== "string") result.surface = preset.surface;
  if (typeof result.canvas !== "string") result.canvas = preset.canvas;

  return result;
}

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
    style: styleForTemplate(template.id),
    sections: {
      hero: { visible: true, title: "", subtitle: "" },
      actions: { visible: true, title: "Accesos rápidos" },
      catalog: {
        visible: true,
        title: labels.catalog,
        hint: labels.catalogHint,
        ctaLabel: labels.catalogCta || "",
        ctaUrl: "",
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
    style: normalizeStyle(site.style, templateId),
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
        ctaLabel: replaceIfDefault(
          site.sections.catalog?.ctaLabel,
          currentTemplate.labels.catalogCta || "",
          nextTemplate.labels.catalogCta || ""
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

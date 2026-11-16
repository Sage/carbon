import { es as esESDateLocale } from "date-fns/locale/es";

import Locale from "./locale";

const isSingular = (count: string | number): boolean =>
  (typeof count === "string" ? parseInt(count) : count) === 1;

const esES: Partial<Locale> = {
  locale: () => "es-ES",
  actions: {
    edit: () => "Editar",
    delete: () => "Eliminar",
  },
  actionPopover: {
    ariaLabel: () => "acciones",
  },
  advancedColorPicker: {
    ariaLabel: () => "Cambiar color",
    currentColorDescriptionTerm: () => "Color aplicado:",
    currentColorAssigned: (currentColor) => currentColor,
  },
  batchSelection: {
    ariaLabels: {
      close: () => "Cerrar",
    },
    selected: (count, total) =>
      total
        ? `Elementos seleccionados: ${count} de ${total}`
        : `Elementos seleccionados: ${count}`,
  },
  breadcrumbs: {
    ariaLabel: () => "ruta de navegación",
  },
  confirm: {
    no: () => "No",
    yes: () => "Sí",
  },
  characterCount: {
    tooManyCharacters: (count, formattedCount) =>
      count === 1
        ? `Hay ${formattedCount} carácter de más.`
        : `Hay ${formattedCount} caracteres de más.`,
    charactersLeft: (count, formattedCount) =>
      count === 1
        ? `Queda ${formattedCount} carácter.`
        : `Quedan ${formattedCount} caracteres.`,
    visuallyHiddenHint: (formattedCount) =>
      `Puedes introducir hasta ${formattedCount} caracteres.`,
  },
  date: {
    dateFnsLocale: () => esESDateLocale,
    ariaLabels: {
      previousMonthButton: () => "Mes anterior",
      nextMonthButton: () => "Mes siguiente",
      clearButton: () => "Borrar",
      applyButton: () => "Aplicar",
      rangeCalendarDescription: () =>
        "Utiliza las flechas para desplazarte entre fechas y pulsa Intro o la barra espaciadora para selecionar una fecha de inicio y una fecha de fin.",
      startDateSelected: (date) =>
        `Fecha de inicio: ${date}. Selecciona una fecha de fin.`,
      rangeSelected: (start, end, count) =>
        count === 1
          ? `Rango seleccionado: del ${start} al ${end}. ${count} día`
          : `Rango seleccionado: del ${start} al ${end}. ${count} días`,
    },
    rangeText: (start, end) => `Del ${start} al ${end}`,
  },
  decimal: {
    ariaLabels: {
      popoverTrigger: () => "Activador del elemento emergente decimal",
      popoverContent: () => "Contenido del elemento emergente decimal",
    },
  },
  dialog: {
    ariaLabels: {
      close: () => "Cerrar",
    },
  },
  dismissibleBox: {
    ariaLabels: {
      close: () => "Cerrar",
    },
  },
  errors: {
    messages: {
      formSummary:
        /* istanbul ignore next */
        (errors, warnings, type) => {
          const errorPlural = isSingular(errors) ? "error" : "errores";
          const warningPlural = isSingular(warnings) ? "aviso" : "avisos";

          if (errors && warnings && type === "warning") {
            return ["y", `${warnings} ${warningPlural}`];
          }
          if (errors) {
            return ["Hay", `${errors} ${errorPlural}`];
          }
          if (warnings) {
            return ["Hay", `${warnings} ${warningPlural}`];
          }
          return null;
        },
    },
  },
  fileInput: {
    dragAndDrop: (selectButtonText, multiple = false) => {
      if (!selectButtonText) {
        return multiple
          ? "También los puedes arrastrar hasta aquí."
          : "También lo puedes arrastrar hasta aquí.";
      }

      return `Arrastra ${
        multiple ? "los ficheros" : "el fichero"
      } hasta aquí o utiliza ${selectButtonText} para elegir${
        multiple ? "los" : "lo"
      }.`;
    },
    selectFile: (multiple = false) =>
      multiple ? "Seleccionar ficheros" : "Seleccionar fichero",
    requiredDescription: () => "Este campo es obligatorio.",
    currentFiles: (count) => `Ficheros: ${count}`,
    currentFilesProgressSummary: ({
      totalCount,
      uploadingCount,
      completedCount,
    }) => {
      const summaries: string[] = [];

      if (uploadingCount > 0) {
        summaries.push(
          `Subiendo ${uploadingCount} ${
            uploadingCount === 1 ? "fichero..." : "ficheros..."
          }`,
        );
      }

      if (completedCount > 0) {
        summaries.push(
          completedCount === 1 && totalCount === 1
            ? "Ficheros subidos: 1"
            : `Ficheros subidos: ${completedCount} de ${totalCount}.`,
        );
      }

      const summary = summaries.join(", ");

      return summary && !summary.endsWith(".") ? `${summary}.` : summary;
    },
    currentFilesErrorSummary: ({ errorCount }) =>
      errorCount === 1
        ? "Hay 1 fichero que no se ha subido."
        : `Hay ${errorCount} ficheros que no se han subido.`,
    previouslyUploadedFiles: (count) =>
      count === 1
        ? `Ya se ha subido ${count} fichero.`
        : `Ya se han subido ${count} ficheros.`,
    uploading: () => "Subiendo...",
    uploaded: () => "Fichero subido",
    uploadErrorDetails: () => "Detalles del error",
    announcements: {
      filesAdded: (files) =>
        files.length === 1
          ? `Fichero seleccionado: ${files[0]}.`
          : `Ficheros seleccionados: ${files.join(", ")}.`,
      uploadComplete: (files) => `Subida completada: ${files.join(", ")}.`,
      fileDeleted: (file) => `Fichero eliminado: ${file}.`,
      fileRemoved: (file) => `Fichero quitado: ${file}.`,
      uploadCancelled: (file) => `Subida cancelada: ${file}.`,
    },
    actions: {
      cancel: () => "Cancelar",
      delete: () => "Eliminar",
      remove: () => "Quitar",
      retry: () => "Reintentar",
      preview: () => "Previsualizar",
    },
  },
  heading: {
    backLinkAriaLabel: () => "Volver",
  },
  link: {
    skipLinkLabel: () => "Ir al contenido principal",
  },
  linkPreview: {
    closeButtonAriaLabel: () => "Cerrar",
  },
  loader: {
    loading: () => "Cargando...",
  },
  loaderSpinner: {
    loading: () => "Cargando...",
  },
  loaderStar: {
    loading: () => "Cargando...",
  },
  menuFullscreen: {
    ariaLabels: { closeButton: () => "Cerrar" },
  },
  message: {
    closeButtonAriaLabel: () => "Cerrar",
    error: () => "Error",
    info: () => "Información",
    success: () => "Acción realizada",
    warning: () => "Aviso",
    neutral: () => "Información",
    ai: () => "Información generada por IA",
  },
  numeralDate: {
    validation: {
      day: (month, daysInMonth) => {
        if (month && daysInMonth) {
          return `El día del mes ${month} debe ser un número comprendido entre 1 y ${daysInMonth}.`;
        }
        return "El día debe ser un número comprendido entre 1 y 31.";
      },
      month: () => "El mes debe ser un número comprendido entre 1 y 12.",
      year: () => "El año debe ser un número comprendido entre 1800 y 2200.",
    },
    labels: {
      day: () => "Día",
      month: () => "Mes",
      year: () => "Año",
    },
  },
  pager: {
    firstAriaLabel: (totalPages?: string | number) =>
      `Ir a primera página ${totalPages ? `(página 1 de ${totalPages})` : ""} `,
    lastAriaLabel: (totalPages?: string | number) =>
      `Ir a última página ${totalPages ? `(página ${totalPages} de ${totalPages})` : ""} `,
    nextAriaLabel: (nextPage?: number | string, totalPages?: string | number) =>
      `Ir a página siguiente ${nextPage && totalPages ? `(página ${nextPage} de ${totalPages})` : ""}`,
    previousAriaLabel: (
      previousPage?: number | string,
      totalPages?: string | number,
    ) =>
      `Ir a página anterior ${previousPage && totalPages ? `(página ${previousPage} de ${totalPages})` : ""}`,
    pageX: (currentPage?: number | string) =>
      `Página${currentPage ? ` ${currentPage}` : ""}`,
    ofY: (totalPages: number | string) => `de ${totalPages}`,
    itemsPerPage: () => "Elementos por página",
    totalItems: () => "elementos en total",
    ariaLabel: () => "Paginación",
  },
  password: {
    buttonLabelHide: () => "Ocultar",
    buttonLabelShow: () => "Mostrar",
    ariaLabelHide: () => "Ocultar contraseña",
    ariaLabelShow: () => "Mostrar contraseña",
    ariaLiveShownMessage: () =>
      "Tu contraseña se muestra en pantalla. Si estás en un entorno seguro, coloca el cursor sobre ella para que se te lea en voz alta.",
    ariaLiveHiddenMessage: () => "La contraseña está oculta.",
  },
  progressTracker: {
    of: () => "de",
  },
  pod: {
    undo: () => "Deshacer",
  },
  popoverContainer: {
    openButton: {
      text: () => "Acciones",
    },
  },
  tabs: {
    error: (tabTitle) => `Hay errores en la pestaña ${tabTitle}`,
    info: (tabTitle) => `Hay información relevante en la pestaña ${tabTitle}`,
    warning: (tabTitle) => `Hay avisos en la pestaña ${tabTitle}`,
  },
  textEditor: {
    boldAria: () => "Negrita",
    cancelButton: () => "Cancelar",
    cancelButtonAria: () => "Cancelar",
    characterCounter(count: number | string) {
      return `Quedan ${typeof count === "number" ? count.toString() : count} caracteres`;
    },
    characterLimit(count: number) {
      return `El límite de ${count} caracteres se ha superado.`;
    },
    contentEditorAria: () => "Editor de contenidos de texto enriquecido",
    italicAria: () => "Cursiva",
    orderedListAria: () => "Lista ordenada",
    saveButton: () => "Guardar",
    saveButtonAria: () => "Guardar",
    toolbarAriaLabel: () => "Formato",
    unorderedListAria: () => "Lista no ordenada",
    hyperlink: {
      buttonAria: () => "Hyperlink",
      cancelButton: () => "Cancel",
      cancelButtonAria: () => "Cancel",
      dialogTitle: () => "Add link",
      formKey: () => "El asterisco (*) indica información obligatoria",
      linkFieldLabel: () => "Dirección de enlace",
      linkFieldErrorMessage: () => "Introduce la dirección del enlace",
      saveButton: () => "Save",
      saveButtonAria: () => "Save",
      textFieldLabel: () => "Texto de enlace",
      textFieldErrorMessage: () => "Introduce el texto del enlace",
    },
    typography: {
      selectAria: () => "Heading type",
      paragraph: () => "Paragraph",
      title: () => "Title",
      subtitle: () => "Subtitle",
      sectionHeader: () => "Section header",
      sectionSubheader: () => "Section subheader",
    },
    underlineAria: () => "Underline",
    mentions: {
      listAriaLabel: () => "List of mentionable people",
    },
  },
  search: {
    searchButtonText: () => "Buscar",
    assistiveHint: () =>
      "Usa las flechas arriba y abajo para explorar las sugerencias de búsqueda y pulsa Intro para seleccionarlas. En pantallas táctiles, toca o desliza el dedo para navegar.",
    queryTooShort: (minQueryLength) =>
      `Escribe al menos ${minQueryLength} caracteres para obtener resultados.`,
    noResults: () => "No se ha encontrado ningún resultado",
    results: (length) => {
      const words = {
        result: length === 1 ? "resultado" : "resultados",
        available: 1 === 1 ? "disponible" : "disponibles",
      };

      return `${length} ${words.result} ${words.available}.`;
    },
  },
  select: {
    actionButtonText: () => "Añadir elemento",
    placeholder: () => "Seleccionar...",
    noResultsForTerm: (term) => `No hay resultados para ${term}.`,
  },
  sidebar: {
    ariaLabels: {
      close: () => "Cerrar",
    },
  },
  skeleton: {
    loading: () => "Cargando",
  },
  sort: {
    accessibleName: (sortContent, sortType) =>
      `Ordenar todos los contenidos ${sortContent && `de tipo ${sortContent}`}${
        sortType
          ? ` según orden ${
              sortType === "ascending" ? "ascendente" : "descendente"
            }.`
          : " según orden ascendente o descendente."
      }`,
  },
  splitButton: {
    ariaLabel: () => "Mostrar más",
  },
  stepFlow: {
    stepLabel: (currentStep, totalSteps) =>
      `Paso ${currentStep} de ${totalSteps}`,
    screenReaderOnlyTitle: (title, currentStep, totalSteps, category) =>
      `${
        category ? `${category}.` : ""
      } ${title}. Paso ${currentStep} de ${totalSteps}.`,
    closeIconAriaLabel: () => "Cerrar",
  },
  switch: {
    on: () => "Sí",
    off: () => "No",
    processingLabel: () => "Procesando",
  },
  tileSelect: {
    deselect: () => "Deseleccionar",
  },
  time: {
    amText: () => "a. m.",
    pmText: () => "p. m.",
    hoursLabelText: () => "Horas",
    minutesLabelText: () => "Minutos",
    hoursAriaLabelText: () => "Horas",
    minutesAriaLabelText: () => "Minutos",
  },
  toast: {
    ariaLabels: {
      close: () => "Cerrar",
    },
    error: () => "",
    info: () => "",
    success: () => "",
    warning: () => "",
    neutral: () => "",
    notification: () => "",
  },
  verticalMenuFullScreen: {
    ariaLabels: {
      close: () => "Cerrar",
    },
  },
};

export default esES;

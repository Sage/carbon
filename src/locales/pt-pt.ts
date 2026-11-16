import { pt as ptPTDateLocale } from "date-fns/locale/pt";

import Locale from "./locale";

const isSingular = (count: string | number): boolean =>
  (typeof count === "string" ? parseInt(count) : count) === 1;

const ptPT: Partial<Locale> = {
  locale: () => "pt-PT",
  actions: {
    edit: () => "Editar",
    delete: () => "Eliminar",
  },
  actionPopover: {
    ariaLabel: () => "ações",
  },
  advancedColorPicker: {
    ariaLabel: () => "Alterar cor",
    currentColorDescriptionTerm: () => "Cor aplicada: ",
    currentColorAssigned: (currentColor) => currentColor,
  },
  batchSelection: {
    ariaLabels: {
      close: () => "Fechar",
    },
    selected: (count, total) =>
      total
        ? `${count} de ${total} registos selecionados`
        : count === 1
          ? `${count} selecionado`
          : `${count} selecionados`,
  },
  breadcrumbs: {
    ariaLabel: () => "caminho de navegação",
  },
  confirm: {
    no: () => "Não",
    yes: () => "Sim",
  },
  characterCount: {
    tooManyCharacters: (count, formattedCount) =>
      count === 1
        ? `${formattedCount} caráter a mais`
        : `${formattedCount} carateres a mais`,
    charactersLeft: (count, formattedCount) =>
      count === 1
        ? `Resta ${formattedCount} caráter`
        : `Restam ${formattedCount} carateres`,
    visuallyHiddenHint: (formattedCount) =>
      `Pode introduzir até ${formattedCount} carateres indefinidos`,
  },
  date: {
    dateFnsLocale: () => ptPTDateLocale,
    ariaLabels: {
      previousMonthButton: () => "Mês anterior",
      nextMonthButton: () => "Mês seguinte",
      clearButton: () => "Limpar",
      applyButton: () => "Aplicar",
      rangeCalendarDescription: () =>
        "Utilize as setas para navegar entre as datas e prima Enter ou a barra de espaço para selecionar as datas de início e de fim.",
      startDateSelected: (date) =>
        `Data de início: ${date}. Selecione uma data de fim.`,
      rangeSelected: (start, end, count) =>
        count === 1
          ? `Intervalo selecionado: de ${start} a ${end}. ${count} dia`
          : `Intervalo selecionado: de ${start} a ${end}. ${count} dias`,
    },
    rangeText: (start, end) => `De ${start} a ${end}`,
    dateFormatOverride: undefined,
  },
  decimal: {
    ariaLabels: {
      popoverTrigger: () => "Acionador de popover decimal",
      popoverContent: () => "Conteúdo do popover decimal",
    },
  },
  dialog: {
    ariaLabels: {
      close: () => "Fechar",
    },
  },
  dismissibleBox: {
    ariaLabels: {
      close: () => "Fechar",
    },
  },
  errors: {
    messages: {
      formSummary:
        /* istanbul ignore next */
        (errors, warnings, type) => {
          const errorPlural = isSingular(errors) ? "erro" : "erros";
          const warningPlural = isSingular(warnings) ? "aviso" : "avisos";

          if (errors && warnings && type === "warning") {
            return ["e", `${warnings} ${warningPlural}`];
          }
          if (errors) {
            return [`Há`, `${errors} ${errorPlural}`];
          }
          if (warnings) {
            return [`Há`, `${warnings} ${warningPlural}`];
          }
          return null;
        },
    },
  },
  fileInput: {
    dragAndDrop: (selectButtonText, multiple = false) => {
      if (!selectButtonText) {
        return multiple
          ? "ou arraste e largue os ficheiros"
          : "ou arraste e largue o ficheiro";
      }

      return `Arraste e largue ${
        multiple ? "os ficheiros" : "o ficheiro"
      }, ou utilize ${selectButtonText} para ${
        multiple ? "selecioná-los" : "selecioná-lo"
      }.`;
    },
    selectFile: (multiple = false) =>
      multiple ? "Selecionar ficheiros" : "Selecionar ficheiro",
    requiredDescription: () => "Este campo é obrigatório.",
    currentFiles: (count) =>
      count === 1 ? `Ficheiro atual (${count})` : `Ficheiros atuais (${count})`,
    currentFilesProgressSummary: ({
      totalCount,
      uploadingCount,
      completedCount,
    }) => {
      const summaries: string[] = [];

      if (uploadingCount > 0) {
        summaries.push(
          `A carregar ${uploadingCount} ${
            uploadingCount === 1 ? "ficheiro..." : "ficheiros..."
          }`,
        );
      }

      if (completedCount > 0) {
        summaries.push(
          completedCount === 1 && totalCount === 1
            ? "Foi carregado 1 ficheiro"
            : `Foram carregados ${completedCount} de ${totalCount} ficheiros`,
        );
      }

      const summary = summaries.join(", ");

      return summary && !summary.endsWith(".") ? `${summary}.` : summary;
    },
    currentFilesErrorSummary: ({ errorCount }) =>
      errorCount === 1
        ? "Não foi possível carregar 1 ficheiro."
        : `Não foi possível carregar ${errorCount} ficheiros.`,
    previouslyUploadedFiles: (count) =>
      count === 1
        ? `Ficheiro carregado anteriormente (${count})`
        : `Ficheiros carregados anteriormente (${count})`,
    uploading: () => "A carregar...",
    uploaded: () => "Ficheiro carregado",
    uploadErrorDetails: () => "Detalhes do erro",
    announcements: {
      filesAdded: (files) =>
        files.length === 1
          ? `Ficheiro selecionado: ${files[0]}.`
          : `Ficheiros selecionados: ${files.join(", ")}.`,
      uploadComplete: (files) => `Carregamento concluído: ${files.join(", ")}.`,
      fileDeleted: (file) => `Ficheiro eliminado: ${file}.`,
      fileRemoved: (file) => `Ficheiro removido: ${file}.`,
      uploadCancelled: (file) => `Carregamento cancelado: ${file}.`,
    },
    actions: {
      cancel: () => "Cancelar",
      delete: () => "Eliminar",
      remove: () => "Remover",
      retry: () => "Tentar novamente",
      preview: () => "Pré-visualizar",
    },
  },
  heading: {
    backLinkAriaLabel: () => "Retroceder",
  },
  link: {
    skipLinkLabel: () => "Ir para o conteúdo principal",
  },
  linkPreview: {
    closeButtonAriaLabel: () => "Fechar",
  },
  loader: {
    loading: () => "A carregar...",
  },
  loaderSpinner: {
    loading: () => "A carregar...",
  },
  loaderStar: {
    loading: () => "A carregar...",
  },
  menuFullscreen: {
    ariaLabels: { closeButton: () => "Fechar" },
  },
  message: {
    closeButtonAriaLabel: () => "Fechar",
    error: () => "Erro",
    info: () => "Informação",
    success: () => "Sucesso",
    warning: () => "Aviso",
    neutral: () => "Informação",
    ai: () => "Informação gerada por IA",
    callout: () => "Alerta",
  },
  numeralDate: {
    validation: {
      day: (month, daysInMonth) => {
        if (month && daysInMonth) {
          return `O dia de ${month} deve ser um número entre 1 e ${daysInMonth}.`;
        }
        return "O dia deve ser um número entre 1 e 31.";
      },
      month: () => "O mês deve ser um número entre 1 e 12.",
      year: () => "O ano deve ser um número entre 1800 e 2200.",
    },
    labels: {
      day: () => "Dia",
      month: () => "Mês",
      year: () => "Ano",
    },
  },
  pager: {
    firstAriaLabel: (totalPages?: string | number) =>
      `Aceder à primeira página ${totalPages ? `(página 1 de ${totalPages})` : ""}`,
    lastAriaLabel: (totalPages?: string | number) =>
      `Aceder à última página ${totalPages ? `(página ${totalPages} de ${totalPages})` : ""}`,
    nextAriaLabel: (nextPage?: number | string, totalPages?: string | number) =>
      `Aceder à página seguinte ${nextPage && totalPages ? `(página ${nextPage} de ${totalPages})` : ""}`,
    previousAriaLabel: (
      previousPage?: number | string,
      totalPages?: string | number,
    ) =>
      `Aceder à página anterior ${previousPage && totalPages ? `(página ${previousPage} de ${totalPages})` : ""}`,
    pageX: (currentPage?: number | string) =>
      `Página${currentPage ? ` ${currentPage}` : ""}`,
    ofY: (totalPages: number | string) => `de ${totalPages}`,
    itemsPerPage: () => "registos por página",
    totalItems: () => "registos no total",
    ariaLabel: () => "Paginação",
  },
  password: {
    buttonLabelHide: () => "Ocultar",
    buttonLabelShow: () => "Mostrar",
    ariaLabelHide: () => "Ocultar palavra-passe",
    ariaLabelShow: () => "Mostrar palavra-passe",
    ariaLiveShownMessage: () =>
      "A palavra-passe foi apresentada. Se puder fazê-lo em segurança, concentre-se na área de introdução da palavra-passe para que esta lhe seja lida.",
    ariaLiveHiddenMessage: () => "A palavra-passe está oculta.",
  },
  pill: {
    remove: (label: string) => `Remover ${label}`,
  },
  progressTracker: {
    of: () => "de",
  },
  pod: {
    undo: () => "Anular",
  },
  popoverContainer: {
    openButton: {
      text: () => "Ações",
    },
  },
  tabs: {
    error: (tabTitle) => `O separador ${tabTitle} contém erros`,
    info: (tabTitle) => `O separador ${tabTitle} contém informações`,
    warning: (tabTitle) => `O separador ${tabTitle} contém avisos`,
  },
  textEditor: {
    boldAria: () => "Negrito",
    cancelButton: () => "Cancelar",
    cancelButtonAria: () => "Cancelar",
    characterCounter: (count: number | string) => {
      const formattedCount =
        typeof count === "number" ? count.toString() : count;
      return isSingular(count)
        ? `Resta ${formattedCount} caráter`
        : `Restam ${formattedCount} carateres`;
    },
    characterLimit: (count: number) =>
      count === 1
        ? `Ultrapassou o limite em ${count} caráter`
        : `Ultrapassou o limite em ${count} carateres`,
    contentEditorAria: () => "Editor de conteúdo",
    hyperlink: {
      buttonAria: () => "Link",
      cancelButton: () => "Cancelar",
      cancelButtonAria: () => "Cancelar",
      dialogTitle: () => "Adicionar link",
      formKey: () => "Indica um campo obrigatório",
      linkFieldLabel: () => "Endereço do link",
      linkFieldErrorMessage: () => "Introduza o endereço do link",
      saveButton: () => "Guardar",
      saveButtonAria: () => "Guardar",
      textFieldLabel: () => "Texto do link",
      textFieldErrorMessage: () => "Introduza o texto do link",
    },
    typography: {
      selectAria: () => "Tipo de título",
      paragraph: () => "Parágrafo",
      title: () => "Título",
      subtitle: () => "Subtítulo",
      sectionHeader: () => "Cabeçalho da secção",
      sectionSubheader: () => "Subcabeçalho da secção",
    },
    italicAria: () => "Itálico",
    orderedListAria: () => "Lista ordenada",
    saveButton: () => "Guardar",
    saveButtonAria: () => "Guardar",
    toolbarAriaLabel: () => "Formatação",
    underlineAria: () => "Sublinhado",
    unorderedListAria: () => "Lista não ordenada",
    mentions: {
      listAriaLabel: () => "Lista de pessoas que podem ser mencionadas",
    },
  },
  search: {
    searchButtonText: () => "Pesquisar",
    assistiveHint: () =>
      "Quando existirem sugestões de pesquisa, utilize as teclas de seta para cima e para baixo para percorrer os resultados e prima Enter para selecionar. Nos dispositivos táteis, explore os resultados através do toque ou de gestos de deslize.",
    queryTooShort: (minQueryLength) =>
      `Introduza pelo menos ${minQueryLength} carateres para obter resultados.`,
    noResults: () => "Não foram encontrados resultados",
    results: (length) => {
      const words = {
        result: length === 1 ? "resultado" : "resultados",
        available: length === 1 ? "disponível" : "disponíveis",
      };

      return `${length} ${words.result} ${words.available}.`;
    },
  },
  select: {
    actionButtonText: () => "Adicionar novo item",
    placeholder: () => "Selecione...",
    noResultsForTerm: (term) => `Não há resultados para ${term}`,
  },
  sidebar: {
    ariaLabels: {
      close: () => "Fechar",
    },
  },
  skeleton: {
    loading: () => "A carregar",
  },
  sort: {
    accessibleName: (sortContent, sortType) =>
      `Ordenar todos os ${sortContent || "itens"}${
        sortType
          ? ` por ordem ${sortType}.`
          : " por ordem ascendente ou descendente."
      }`,
  },
  splitButton: {
    ariaLabel: () => "Mostrar mais",
  },
  stepFlow: {
    stepLabel: (currentStep, totalSteps) =>
      `Passo ${currentStep} de ${totalSteps}`,
    screenReaderOnlyTitle: (title, currentStep, totalSteps, category) =>
      `${
        category ? `${category}.` : ""
      } ${title}. Passo ${currentStep} de ${totalSteps}.`,
    closeIconAriaLabel: () => "Fechar",
  },
  switch: {
    on: () => "On",
    off: () => "Off",
    processingLabel: () => "A processar",
  },
  tileSelect: {
    deselect: () => "Desmarcar",
  },
  time: {
    amText: () => "AM",
    pmText: () => "PM",
    hoursLabelText: () => "Horas",
    minutesLabelText: () => "Minutos",
    hoursAriaLabelText: () => "Horas",
    minutesAriaLabelText: () => "Minutos",
  },
  toast: {
    ariaLabels: {
      close: () => "Fechar",
    },
    error: () => "Erro",
    info: () => "Informação",
    success: () => "Sucesso",
    warning: () => "Aviso",
    neutral: () => "Informação",
    notification: () => "Notificação",
  },
  verticalMenu: {
    ariaLabels: {
      responsiveMenuLauncher: () => "Arranque da aplicação",
      responsiveMenuCloseButton: () => "Fechar aplicação",
      responsiveMenuAria: () => "Menu da aplicação",
    },
  },
  verticalMenuFullScreen: {
    ariaLabels: {
      close: () => "Fechar",
    },
  },
};

export default ptPT;

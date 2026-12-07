/* =========================================================
   AGROCODE - COMPLETE SCRIPT.JS
   R Code Repository for Agricultural Research
   ========================================================= */

/* =========================
   1. ELEMENTS
   ========================= */

const datasetFile = document.getElementById("datasetFile");
const resetDatasetBtn = document.getElementById("resetDatasetBtn");
const fileStatus = document.getElementById("fileStatus");
const datasetInfo = document.getElementById("datasetInfo");
const searchInput = document.getElementById("searchInput");
const scriptList = document.getElementById("scriptList");
const packageLibraryView = document.getElementById("packageLibraryView");
const editor = document.getElementById("editor");
const scriptTitle = document.getElementById("scriptTitle");
const scriptDescription = document.getElementById("scriptDescription");
const favoriteBtn = document.getElementById("favoriteBtn");
const customization = document.getElementById("customization");
const copyBtn = document.getElementById("copyBtn");
const downloadBtn = document.getElementById("downloadBtn");
const codePreview = document.getElementById("codePreview");
const actionStatus = document.getElementById("actionStatus");
const exampleDatasets = document.getElementById("exampleDatasets");
const methodGuide = document.getElementById("methodGuide");
const favoritesBtn = document.getElementById("favoritesBtn");

/* =========================
   2. STORAGE
   ========================= */

const DATASET_STORAGE = "agrocodeActiveDataset";
const OBJECT_STORAGE = "agrocodeActiveDatasetObject";
const FAVORITES_STORAGE = "agrocodeFavorites";

let activeScript = null;
let activeCategory = "import";
let showingFavorites = false;
let uploadedDataset = null;
let uploadedDatasetColumns = [];

let uploadedWorkbook = null;
let selectedDatasetSheet = null;
let currentCode = "";

let favorites = JSON.parse(
    localStorage.getItem(FAVORITES_STORAGE) || "[]"
);

let activeDatasetFilename =
    localStorage.getItem(DATASET_STORAGE) || "your_dataset.csv";

let activeObjectName =
    localStorage.getItem(OBJECT_STORAGE) || "data";

/* =========================
   3. HELPER FUNCTIONS
   ========================= */

function saveFavorites() {
    localStorage.setItem(
        FAVORITES_STORAGE,
        JSON.stringify(favorites)
    );
}

function setActiveDataset(filename) {
    activeDatasetFilename = filename;

    localStorage.setItem(
        DATASET_STORAGE,
        filename
    );

    updateDatasetDisplay();
}

function setActiveDatasetObjectName(name) {
    activeObjectName = name || "data";

    localStorage.setItem(
        OBJECT_STORAGE,
        activeObjectName
    );
}

function getActiveDatasetFilename() {
    return activeDatasetFilename || "your_dataset.csv";
}

function getActiveDatasetObjectName() {
    return activeObjectName || "data";
}

function rString(value) {
    return '"' + String(value)
        .replace(/\\/g, "\\\\")
        .replace(/"/g, '\\"') + '"';
}

function rName(value) {
    let name = String(value || "data")
        .replace(/[^a-zA-Z0-9._]/g, "_");

    if (!/^[a-zA-Z.]/.test(name)) {
        name = "data_" + name;
    }

    return name;
}

function rColumn(value, object = "data") {
    return object + "[[" + rString(value) + "]]";
}

function rImport(filename, object = "data") {
    const extension = filename.split(".").pop().toLowerCase();

    if (extension === "xlsx" || extension === "xls") {
        return (
            'library(readxl)\n' +
            object + ' <- read_excel(' + rString(filename) + ')\n'
        );
    }

    return (
        object + ' <- read.csv(' + rString(filename) +
        ', stringsAsFactors = FALSE)\n'
    );
}

function escapeHTML(value) {
    return String(value).replace(/[&<>"']/g, character => {
        const entities = {
            "&": "&amp;",
            "<": "&lt;",
            ">": "&gt;",
            '"': "&quot;",
            "'": "&#039;"
        };

        return entities[character];
    });
}

function showStatus(message) {
    if (actionStatus) {
        actionStatus.textContent = message;
    }
}

function updateDatasetDisplay() {
    if (datasetInfo) {
        datasetInfo.textContent =
            "Active dataset: " + getActiveDatasetFilename();
    }

    if (fileStatus && !uploadedDataset) {
        fileStatus.textContent =
            "Using filename: " + getActiveDatasetFilename();
    }
}

/* =========================
   4. CATEGORY DEFINITIONS
   ========================= */

const categoryLabels = {
    all: "All Scripts",
    "package-library": "R Package Library",

    import: "Data Import",
    cleaning: "Data Cleaning & Preparation",
    descriptive: "Descriptive Statistics",
    testing: "Statistical Tests",
    correlation: "Correlation Analysis",
    regression: "Regression Analysis",
    posthoc: "Post Hoc Tests",

    viz_basic: "Basic Graphs",
    viz_distribution: "Distribution Visualization",
    viz_diagnostics: "Statistical Assumptions & Diagnostics",
    viz_multivariate: "Multivariate Analysis & Visualization",
    viz_agriculture: "Agricultural Analysis",
    viz_quality: "Quality Control",
    viz_omics: "Molecular Biology & Omics",
    proteomics: "Proteomics & RBPome Analysis"
};

const visualizationCategories = [
    {
        key: "viz_basic",
        label: "Basic Graphs"
    },
    {
        key: "viz_distribution",
        label: "Distribution Visualization"
    },
    {
        key: "viz_diagnostics",
        label: "Statistical Assumptions & Diagnostics"
    },
    {
        key: "viz_multivariate",
        label: "Multivariate Analysis & Visualization"
    },
    {
        key: "viz_agriculture",
        label: "Agricultural Analysis"
    },
    {
        key: "viz_quality",
        label: "Quality Control"
    },
    {
        key: "viz_omics",
        label: "Molecular Biology & Omics"
    },

];

/* =========================
   5. SCRIPT REPOSITORY
   ========================= */

const scripts = [];

function addScript(
    id,
    title,
    description,
    category,
    fields,
    code,
    packages = []
) {
    scripts.push({
        id,
        title,
        description,
        category,
        fields: fields || [],
        code,
        packages
    });
}

/* =========================
   DATA IMPORT
   ========================= */

addScript(
    1,
    "Import Dataset",
    "Import CSV or Excel datasets into R.",
    "import",
    [
        {
            key: "filename",
            label: "Dataset filename",
            value: "your_dataset.csv"
        },
        {
            key: "object",
            label: "R object name",
            value: "data"
        }
    ],
    v => {
        const object = rName(v.object);

        return (
            "library(readr)\n" +
            "library(readxl)\n\n" +
            "file_path <- " + rString(v.filename) + "\n\n" +
            "if (grepl('\\\\.xlsx$|\\\\.xls$', file_path, ignore.case = TRUE)) {\n" +
            "  " + object + " <- read_excel(file_path)\n" +
            "} else {\n" +
            "  " + object + " <- read_csv(file_path)\n" +
            "}\n\n" +
            "head(" + object + ")\n" +
            "str(" + object + ")\n" +
            "summary(" + object + ")"
        );
    },
    ["readr", "readxl"]
);

/* =========================
   DATA CLEANING
   ========================= */

addScript(
    2,
    "Check Missing Values",
    "Identify missing observations in each variable.",
    "cleaning",
    [],
    v => (
        "{{import}}\n" +
        "colSums(is.na(data))\n\n" +
        "missing_summary <- data.frame(\n" +
        "  Variable = names(data),\n" +
        "  Missing = colSums(is.na(data)),\n" +
        "  Percentage = colMeans(is.na(data)) * 100\n" +
        ")\n\n" +
        "print(missing_summary)"
    )
);

addScript(
    3,
    "Remove Missing Values",
    "Remove rows containing missing observations.",
    "cleaning",
    [],
    v => (
        "{{import}}\n" +
        "data_clean <- na.omit(data)\n\n" +
        "cat('Original rows:', nrow(data), '\\n')\n" +
        "cat('Cleaned rows:', nrow(data_clean), '\\n')\n\n" +
        "write.csv(data_clean, 'cleaned_data.csv', row.names = FALSE)"
    )
);

addScript(
    4,
    "Remove Duplicate Rows",
    "Identify and remove duplicated observations.",
    "cleaning",
    [],
    v => (
        "{{import}}\n" +
        "sum(duplicated(data))\n\n" +
        "data_clean <- data[!duplicated(data), ]\n\n" +
        "write.csv(data_clean, 'cleaned_data.csv', row.names = FALSE)"
    )
);

addScript(
    5,
    "Convert Variables to Factors",
    "Convert selected categorical variables into factors.",
    "cleaning",
    [
        {
            key: "columns",
            label: "Categorical columns, separated by commas",
            value: "Treatment, Variety"
        }
    ],
    v => (
        "{{import}}\n" +
        "columns <- c(" +
        v.columns.split(",").map(x => rString(x.trim())).join(", ") +
        ")\n\n" +
        "data[columns] <- lapply(data[columns], factor)\n\n" +
        "str(data)"
    )
);

addScript(
    6,
    "Export Cleaned Dataset",
    "Save a cleaned dataset as a CSV file.",
    "cleaning",
    [
        {
            key: "filename",
            label: "Output filename",
            value: "cleaned_data.csv"
        }
    ],
    v => (
        "{{import}}\n" +
        "write.csv(data, " + rString(v.filename) +
        ", row.names = FALSE)\n\n" +
        "cat('Dataset exported successfully.')"
    )
);

/* =========================
   DESCRIPTIVE STATISTICS
   ========================= */

addScript(
    7,
    "Descriptive Statistics",
    "Calculate mean, median, standard deviation, minimum, and maximum.",
    "descriptive",
    [
        {
            key: "variable",
            label: "Numeric variable",
            value: "Height"
        }
    ],
    v => (
        "{{import}}\n" +
        "x <- data[[" + rString(v.variable) + "]]\n\n" +
        "summary(x)\n\n" +
        "cat('Mean:', mean(x, na.rm = TRUE), '\\n')\n" +
        "cat('Median:', median(x, na.rm = TRUE), '\\n')\n" +
        "cat('SD:', sd(x, na.rm = TRUE), '\\n')\n" +
        "cat('Variance:', var(x, na.rm = TRUE), '\\n')"
    )
);

addScript(
    8,
    "Frequency Distribution",
    "Create a frequency and percentage table.",
    "descriptive",
    [
        {
            key: "variable",
            label: "Categorical variable",
            value: "Treatment"
        }
    ],
    v => (
        "{{import}}\n" +
        "freq <- table(data[[" + rString(v.variable) + "]])\n\n" +
        "percentage <- prop.table(freq) * 100\n\n" +
        "result <- data.frame(\n" +
        "  Frequency = as.vector(freq),\n" +
        "  Percentage = round(as.vector(percentage), 2)\n" +
        ")\n\n" +
        "rownames(result) <- names(freq)\n" +
        "print(result)"
    )
);

addScript(
    9,
    "Grouped Mean",
    "Calculate the mean of a numeric variable by group.",
    "descriptive",
    [
        {
            key: "group",
            label: "Grouping variable",
            value: "Treatment"
        },
        {
            key: "variable",
            label: "Numeric variable",
            value: "Height"
        }
    ],
    v => (
        "{{import}}\n" +
        "aggregate(\n" +
        "  data[[" + rString(v.variable) + "]],\n" +
        "  by = list(data[[" + rString(v.group) + "]]),\n" +
        "  FUN = function(x) mean(x, na.rm = TRUE)\n" +
        ")"
    )
);

/* =========================
   ADDITIONAL DESCRIPTIVE STATISTICS
   ========================= */

addScript(
    100, "Median and Mode",
    "Calculate the median and identify the most frequent value or category.",
    "descriptive",
    [{ key: "variable", label: "Variable", value: "Measurement" }],
    v => "{{import}}\n" +
        "x <- data[[" + rString(v.variable) + "]]\n\n" +
        "cat('Median:', median(x, na.rm = TRUE), '\n')\n" +
        "mode_values <- names(which(table(x) == max(table(x))))\n" +
        "cat('Mode(s):', paste(mode_values, collapse = ', '), '\n')"
);

addScript(
    101, "Variance and Standard Deviation",
    "Measure the absolute variability of a numeric variable.",
    "descriptive",
    [{ key: "variable", label: "Numeric variable", value: "Measurement" }],
    v => "{{import}}\n" +
        "x <- data[[" + rString(v.variable) + "]]\n\n" +
        "cat('Variance:', var(x, na.rm = TRUE), '\n')\n" +
        "cat('Standard deviation:', sd(x, na.rm = TRUE), '\n')"
);

addScript(
    102, "Quartiles and Interquartile Range",
    "Calculate Q1, median, Q3, and the interquartile range (IQR).",
    "descriptive",
    [{ key: "variable", label: "Numeric variable", value: "Measurement" }],
    v => "{{import}}\n" +
        "x <- data[[" + rString(v.variable) + "]]\n\n" +
        "quartiles <- quantile(x, probs = c(0.25, 0.50, 0.75), na.rm = TRUE)\n" +
        "print(quartiles)\n" +
        "cat('IQR:', IQR(x, na.rm = TRUE), '\n')"
);

addScript(
    103, "Minimum and Maximum",
    "Find the smallest and largest observed values and the overall range.",
    "descriptive",
    [{ key: "variable", label: "Numeric variable", value: "Measurement" }],
    v => "{{import}}\n" +
        "x <- data[[" + rString(v.variable) + "]]\n\n" +
        "cat('Minimum:', min(x, na.rm = TRUE), '\n')\n" +
        "cat('Maximum:', max(x, na.rm = TRUE), '\n')\n" +
        "cat('Range:', diff(range(x, na.rm = TRUE)), '\n')"
);

addScript(
    104, "Coefficient of Variation",
    "Express standard deviation as a percentage of the mean to describe relative variability.",
    "descriptive",
    [{ key: "variable", label: "Numeric variable", value: "Measurement" }],
    v => "{{import}}\n" +
        "x <- data[[" + rString(v.variable) + "]]\n" +
        "x <- x[!is.na(x)]\n\n" +
        "if (mean(x) == 0) stop('CV is undefined when the mean is zero.')\n" +
        "cv <- sd(x) / abs(mean(x)) * 100\n" +
        "cat('Coefficient of Variation:', round(cv, 2), '%\n')"
);

addScript(
    105, "Cross Tabulation",
    "Create a two-way frequency table for two categorical variables.",
    "descriptive",
    [
        { key: "row", label: "Row variable", value: "Treatment" },
        { key: "column", label: "Column variable", value: "Outcome" }
    ],
    v => "{{import}}\n" +
        "cross_tab <- table(data[[" + rString(v.row) + "]], data[[" + rString(v.column) + "]], useNA = 'ifany')\n\n" +
        "cat('Counts:\n')\nprint(cross_tab)\n\n" +
        "cat('Row percentages:\n')\nprint(round(prop.table(cross_tab, margin = 1) * 100, 2))"
);

addScript(
    106, "Grouped Descriptive Summary",
    "Summarize mean, median, standard deviation, minimum, and maximum within each group.",
    "descriptive",
    [
        { key: "group", label: "Grouping variable", value: "Treatment" },
        { key: "variable", label: "Numeric variable", value: "Measurement" }
    ],
    v => "{{import}}\n" +
        "group_summary <- aggregate(data[[" + rString(v.variable) + "]],\n" +
        "  by = list(Group = data[[" + rString(v.group) + "]]),\n" +
        "  FUN = function(x) c(Mean = mean(x, na.rm = TRUE), Median = median(x, na.rm = TRUE),\n" +
        "                     SD = sd(x, na.rm = TRUE), Min = min(x, na.rm = TRUE), Max = max(x, na.rm = TRUE)))\n\n" +
        "summary_values <- as.data.frame(group_summary$x)\n\n" +

"summary_table <- data.frame(\n" +
"  Group = group_summary$Group,\n" +
"  summary_values,\n" +
"  check.names = FALSE\n" +
")\n\n" +
"print(summary_table)"
);

addScript(
    107, "Five-Number Summary",
    "Report the minimum, first quartile, median, third quartile, and maximum.",
    "descriptive",
    [{ key: "variable", label: "Numeric variable", value: "Measurement" }],
    v => "{{import}}\n" +
        "x <- data[[" + rString(v.variable) + "]]\n\n" +
        "five_number <- fivenum(x, na.rm = TRUE)\n" +
        "names(five_number) <- c('Minimum', 'Q1', 'Median', 'Q3', 'Maximum')\n" +
        "print(five_number)"
);

/* =========================
   STATISTICAL TESTS
   ========================= */

addScript(
    10,
    "Correlation Analysis",
    "Measure the correlation between two numeric variables.",
    "testing",
    [
        {
            key: "x",
            label: "First variable",
            value: "Height"
        },
        {
            key: "y",
            label: "Second variable",
            value: "Weight"
        },
        {
            key: "method",
            label: "Correlation method",
            value: "pearson"
        }
    ],
    v => (
        "{{import}}\n" +
        "cor.test(\n" +
        "  data[[" + rString(v.x) + "]],\n" +
        "  data[[" + rString(v.y) + "]],\n" +
        "  method = " + rString(v.method) + "\n" +
        ")"
    )
);


addScript(
    11,
    "One-Way ANOVA",
    "Compare the means of two or more independent groups.",
    "testing",
    [
        {
            key: "response",
            label: "Response variable",
            value: "Height"
        },
        {
            key: "group",
            label: "Treatment variable",
            value: "Treatment"
        }
    ],
    v => (
        "{{import}}\n" +
        "response_values <- data[[" + rString(v.response) + "]]\n" +
        "group_values <- as.factor(data[[" + rString(v.group) + "]])\n\n" +

        "# Validate input variables\n" +
        "if (!is.numeric(response_values)) {\n" +
        "  stop('The response variable must be numeric.')\n" +
        "}\n\n" +

        "# Prepare complete observations\n" +
        "analysis_data <- data.frame(\n" +
        "  response = response_values,\n" +
        "  group = group_values\n" +
        ")\n" +
        "analysis_data <- analysis_data[complete.cases(analysis_data), ]\n" +
        "analysis_data$group <- droplevels(analysis_data$group)\n\n" +

        "# Check group and sample requirements\n" +
        "if (nlevels(analysis_data$group) < 2) {\n" +
        "  stop('At least two groups with valid observations are required.')\n" +
        "}\n\n" +
        "if (nrow(analysis_data) <= nlevels(analysis_data$group)) {\n" +
        "  stop('Insufficient observations to estimate ANOVA residual variance.')\n" +
        "}\n\n" +

        "# Perform One-Way ANOVA\n" +
        "model <- aov(response ~ group, data = analysis_data)\n\n" +
        "summary(model)\n\n" +

        "# Tukey post-hoc comparison\n" +
        "TukeyHSD(model)"
    )
);


addScript(
    12,
    "Kruskal-Wallis Test",
    "Nonparametric alternative to one-way ANOVA.",
    "testing",
    [
        {
            key: "response",
            label: "Response variable",
            value: "Height"
        },
        {
            key: "group",
            label: "Grouping variable",
            value: "Treatment"
        }
    ],
    v => (
        "{{import}}\n" +
        "kruskal.test(\n" +
        "  data[[" + rString(v.response) + "]] ~\n" +
        "  as.factor(data[[" + rString(v.group) + "]]),\n" +
        "  data = data\n" +
        ")"
    )
);

addScript(
    13,
    "Independent Samples t-Test",
    "Compare the means of two independent groups.",
    "testing",
    [
        {
            key: "response",
            label: "Numeric variable",
            value: "Height"
        },
        {
            key: "group",
            label: "Grouping variable",
            value: "Treatment"
        }
    ],
    v => (
        "{{import}}\n" +
        "t.test(\n" +
        "  data[[" + rString(v.response) + "]] ~\n" +
        "  as.factor(data[[" + rString(v.group) + "]]),\n" +
        "  data = data\n" +
        ")"
    )
);

/* =========================================================
   6. VISUALIZATION: BASIC GRAPHS
   ========================================================= */

addScript(
    14,
    "Histogram",
    "Display the distribution of a numeric variable.",
    "viz_basic",
    [
        {
            key: "variable",
            label: "Numeric variable",
            value: "Height"
        }
    ],
    v => (
        "{{import}}\n" +
        "# ==========================================\n" +
        "# COLOR CUSTOMIZATION - edit these values\n" +
        "# ==========================================\n" +
        "hist_fill <- 'darkseagreen'\n" +
        "hist_border <- 'black'\n\n" +
        "library(ggplot2)\n\n" +
        "ggplot(data, aes(x = " + v.variable + ")) +\n" +
        "  geom_histogram(bins = 15, fill = hist_fill, color = hist_border) +\n" +
        "  labs(title = 'Histogram', x = " + rString(v.variable) +
        ", y = 'Frequency') +\n" +
        "  theme_minimal()"
    ),
    ["ggplot2"]
);

addScript(
    15,
    "Bar Graph",
    "Visualize the frequency of categorical variables.",
    "viz_basic",
    [
        {
            key: "variable",
            label: "Categorical variable",
            value: "Treatment"
        }
    ],
    v => (
        "{{import}}\n" +
        "# ==========================================\n" +
        "# COLOR CUSTOMIZATION - edit this value\n" +
        "# ==========================================\n" +
        "bar_fill <- 'darkseagreen'\n\n" +
        "library(ggplot2)\n\n" +
        "ggplot(data, aes(x = " + v.variable + ")) +\n" +
        "  geom_bar(fill = bar_fill) +\n" +
        "  labs(title = 'Bar Graph', x = " + rString(v.variable) +
        ", y = 'Frequency') +\n" +
        "  theme_minimal()"
    ),
    ["ggplot2"]
);

addScript(
    16,
    "Grouped Bar Graph",
    "Compare frequencies across two categorical variables.",
    "viz_basic",
    [
        {
            key: "x",
            label: "First categorical variable",
            value: "Treatment"
        },
        {
            key: "group",
            label: "Second categorical variable",
            value: "Variety"
        }
    ],
    v => (
        "{{import}}\n" +
        "# ==========================================\n" +
        "# COLOR CUSTOMIZATION - edit these colors\n" +
        "# Add or remove colors to match your groups\n" +
        "# ==========================================\n" +
        "group_colors <- c('darkseagreen', 'skyblue', 'tomato', 'goldenrod')\n\n" +
        "library(ggplot2)\n\n" +
        "ggplot(data, aes(x = " + v.x + ", fill = " + v.group + ")) +\n" +
        "  geom_bar(position = 'dodge') +\n" +
        "  scale_fill_manual(values = group_colors) +\n" +
        "  labs(title = 'Grouped Bar Graph', x = " + rString(v.x) +
        ", fill = " + rString(v.group) + ") +\n" +
        "  theme_minimal()"
    ),
    ["ggplot2"]
);

addScript(
    17,
    "Stacked Bar Graph",
    "Show the composition of categories across groups.",
    "viz_basic",
    [
        {
            key: "x",
            label: "X-axis variable",
            value: "Treatment"
        },
        {
            key: "fill",
            label: "Stacking variable",
            value: "Variety"
        }
    ],
    v => (
        "{{import}}\n" +
        "# ==========================================\n" +
        "# COLOR CUSTOMIZATION - edit these colors\n" +
        "# Add or remove colors to match your groups\n" +
        "# ==========================================\n" +
        "group_colors <- c('darkseagreen', 'skyblue', 'tomato', 'goldenrod')\n\n" +
        "library(ggplot2)\n\n" +
        "ggplot(data, aes(x = " + v.x + ", fill = " + v.fill + ")) +\n" +
        "  geom_bar(position = 'stack') +\n" +
        "  scale_fill_manual(values = group_colors) +\n" +
        "  labs(title = 'Stacked Bar Graph', x = " + rString(v.x) +
        ", fill = " + rString(v.fill) + ") +\n" +
        "  theme_minimal()"
    ),
    ["ggplot2"]
);

addScript(
    18,
    "Line Graph",
    "Show changes in a numeric variable over time.",
    "viz_basic",
    [
        {
            key: "x",
            label: "Time or x-axis variable",
            value: "Time"
        },
        {
            key: "y",
            label: "Numeric variable",
            value: "Height"
        }
    ],
    v => (
        "{{import}}\n" +
        "# ==========================================\n" +
        "# COLOR CUSTOMIZATION - edit these values\n" +
        "# ==========================================\n" +
        "line_color <- 'darkgreen'\n" +
        "point_color <- 'black'\n\n" +
        "library(ggplot2)\n\n" +
        "ggplot(data, aes(x = " + v.x + ", y = " + v.y + ")) +\n" +
        "  geom_line(color = line_color, linewidth = 1) +\n" +
        "  geom_point(color = point_color, size = 2) +\n" +
        "  labs(title = 'Line Graph', x = " + rString(v.x) +
        ", y = " + rString(v.y) + ") +\n" +
        "  theme_minimal()"
    ),
    ["ggplot2"]
);

addScript(
    19,
    "Scatter Plot",
    "Examine the relationship between two numeric variables.",
    "viz_basic",
    [
        {
            key: "x",
            label: "X variable",
            value: "Height"
        },
        {
            key: "y",
            label: "Y variable",
            value: "Weight"
        }
    ],
    v => (
        "{{import}}\n" +
        "# ==========================================\n" +
        "# COLOR CUSTOMIZATION - edit this value\n" +
        "# ==========================================\n" +
        "point_color <- 'darkgreen'\n\n" +
        "library(ggplot2)\n\n" +
        "ggplot(data, aes(x = " + v.x + ", y = " + v.y + ")) +\n" +
        "  geom_point(color = point_color, size = 3) +\n" +
        "  labs(title = 'Scatter Plot', x = " + rString(v.x) +
        ", y = " + rString(v.y) + ") +\n" +
        "  theme_minimal()"
    ),
    ["ggplot2"]
);

addScript(
    20,
    "Scatter Plot with Regression Line",
    "Display a linear trend between two numeric variables.",
    "viz_basic",
    [
        {
            key: "x",
            label: "X variable",
            value: "Height"
        },
        {
            key: "y",
            label: "Y variable",
            value: "Weight"
        }
    ],
    v => (
        "{{import}}\n" +
        "# ==========================================\n" +
        "# COLOR CUSTOMIZATION - edit these values\n" +
        "# ==========================================\n" +
        "point_color <- 'darkgreen'\n" +
        "regression_color <- 'red'\n\n" +
        "library(ggplot2)\n\n" +
        "ggplot(data, aes(x = " + v.x + ", y = " + v.y + ")) +\n" +
        "  geom_point(color = point_color) +\n" +
        "  geom_smooth(method = 'lm', se = TRUE, color = regression_color) +\n" +
        "  labs(title = 'Scatter Plot with Regression Line') +\n" +
        "  theme_minimal()"
    ),
    ["ggplot2"]
);

addScript(
    21,
    "Boxplot",
    "Compare distributions and identify potential outliers.",
    "viz_basic",
    [
        {
            key: "group",
            label: "Grouping variable",
            value: "Treatment"
        },
        {
            key: "response",
            label: "Numeric variable",
            value: "Height"
        }
    ],
    v => (
        "{{import}}\n" +
        "# ==========================================\n" +
        "# COLOR CUSTOMIZATION - edit these values\n" +
        "# ==========================================\n" +
        "box_fill <- 'darkseagreen'\n" +
        "border_color <- 'black'\n\n" +
        "library(ggplot2)\n\n" +
        "ggplot(data, aes(x = " + v.group + ", y = " + v.response + ")) +\n" +
        "  geom_boxplot(fill = box_fill, color = border_color) +\n" +
        "  labs(title = 'Boxplot', x = " + rString(v.group) +
        ", y = " + rString(v.response) + ") +\n" +
        "  theme_minimal()"
    ),
    ["ggplot2"]
);

addScript(
    22,
    "Density Plot",
    "Display the estimated probability density of a numeric variable.",
    "viz_basic",
    [
        {
            key: "variable",
            label: "Numeric variable",
            value: "Height"
        }
    ],
    v => (
        "{{import}}\n" +
        "# ==========================================\n" +
        "# COLOR CUSTOMIZATION - edit these values\n" +
        "# ==========================================\n" +
        "density_fill <- 'darkseagreen'\n" +
        "density_border <- 'darkgreen'\n\n" +
        "library(ggplot2)\n\n" +
        "ggplot(data, aes(x = " + v.variable + ")) +\n" +
        "  geom_density(fill = density_fill, color = density_border, alpha = 0.5) +\n" +
        "  labs(title = 'Density Plot', x = " + rString(v.variable) +
        ", y = 'Density') +\n" +
        "  theme_minimal()"
    ),
    ["ggplot2"]
);

addScript(
    23,
    "Violin Plot",
    "Compare distributions across treatment groups.",
    "viz_basic",
    [
        {
            key: "group",
            label: "Grouping variable",
            value: "Treatment"
        },
        {
            key: "response",
            label: "Numeric variable",
            value: "Height"
        }
    ],
    v => (
        "{{import}}\n" +
        "# ==========================================\n" +
        "# COLOR CUSTOMIZATION - edit these values\n" +
        "# ==========================================\n" +
        "violin_fill <- 'darkseagreen'\n" +
        "box_fill <- 'white'\n" +
        "border_color <- 'black'\n\n" +
        "library(ggplot2)\n\n" +
        "ggplot(data, aes(x = " + v.group + ", y = " + v.response + ")) +\n" +
        "  geom_violin(fill = violin_fill, color = border_color, alpha = 0.7) +\n" +
        "  geom_boxplot(width = 0.12, fill = box_fill, color = border_color) +\n" +
        "  labs(title = 'Violin Plot') +\n" +
        "  theme_minimal()"
    ),
    ["ggplot2"]
);

addScript(
    24,
    "Area Graph",
    "Display changes in a numeric variable over time using filled areas.",
    "viz_basic",
    [
        {
            key: "x",
            label: "Time variable",
            value: "Time"
        },
        {
            key: "y",
            label: "Numeric variable",
            value: "Height"
        }
    ],
    v => (
        "{{import}}\n" +
        "# ==========================================\n" +
        "# COLOR CUSTOMIZATION - edit these values\n" +
        "# ==========================================\n" +
        "area_fill <- 'darkseagreen'\n" +
        "line_color <- 'darkgreen'\n\n" +
        "library(ggplot2)\n\n" +
        "ggplot(data, aes(x = " + v.x + ", y = " + v.y + ")) +\n" +
        "  geom_area(fill = area_fill, alpha = 0.6) +\n" +
        "  geom_line(color = line_color) +\n" +
        "  labs(title = 'Area Graph') +\n" +
        "  theme_minimal()"
    ),
    ["ggplot2"]
);

/* =========================================================
   7. VISUALIZATION: STATISTICAL DISTRIBUTION
   ========================================================= */

addScript(
    25,
    "Normal Q-Q Plot",
    "Assess whether a numeric variable approximately follows a normal distribution.",
    "viz_distribution",
    [
        {
            key: "variable",
            label: "Numeric variable",
            value: "Height"
        }
    ],
    v => (
        "{{import}}\n" +
        "library(ggplot2)\n\n" +
        "ggplot(data, aes(sample = " + v.variable + ")) +\n" +
        "  stat_qq() +\n" +
        "  stat_qq_line(color = 'red') +\n" +
        "  labs(title = 'Normal Q-Q Plot') +\n" +
        "  theme_minimal()"
    ),
    ["ggplot2"]
);

addScript(
    26,
    "Histogram with Density Curve",
    "Display a histogram together with its density estimate.",
    "viz_distribution",
    [
        {
            key: "variable",
            label: "Numeric variable",
            value: "Height"
        }
    ],
    v => (
        "{{import}}\n" +
        "library(ggplot2)\n\n" +
        "ggplot(data, aes(x = " + v.variable + ")) +\n" +
        "  geom_histogram(aes(y = after_stat(density)), bins = 15,\n" +
        "                 fill = 'darkseagreen', color = 'black') +\n" +
        "  geom_density(color = 'red', linewidth = 1) +\n" +
        "  labs(title = 'Histogram with Density Curve') +\n" +
        "  theme_minimal()"
    ),
    ["ggplot2"]
);

addScript(
    27,
    "Empirical Cumulative Distribution",
    "Visualize the cumulative distribution of a numeric variable.",
    "viz_distribution",
    [
        {
            key: "variable",
            label: "Numeric variable",
            value: "Height"
        }
    ],
    v => (
        "{{import}}\n" +
        "library(ggplot2)\n\n" +
        "ggplot(data, aes(x = " + v.variable + ")) +\n" +
        "  stat_ecdf(geom = 'step', color = 'darkgreen') +\n" +
        "  labs(title = 'Empirical Cumulative Distribution',\n" +
        "       x = " + rString(v.variable) + ", y = 'Cumulative Probability') +\n" +
        "  theme_minimal()"
    ),
    ["ggplot2"]
);

addScript(
    28,
    "Ridgeline Plot",
    "Compare distributions across multiple groups.",
    "viz_distribution",
    [
        {
            key: "group",
            label: "Grouping variable",
            value: "Treatment"
        },
        {
            key: "response",
            label: "Numeric variable",
            value: "Height"
        }
    ],
    v => (
        "{{import}}\n" +
        "library(ggplot2)\n" +
        "library(ggridges)\n\n" +
        "ggplot(data, aes(x = " + v.response + ", y = " + v.group + ")) +\n" +
        "  geom_density_ridges(fill = 'darkseagreen', alpha = 0.7) +\n" +
        "  labs(title = 'Ridgeline Plot') +\n" +
        "  theme_minimal()"
    ),
    ["ggplot2", "ggridges"]
);

/* =========================================================
   8. VISUALIZATION: STATISTICAL DIAGNOSTICS
   ========================================================= */

addScript(
    29,
    "Regression Diagnostic Plots",
    "Generate standard diagnostic plots for a linear regression model.",
    "viz_diagnostics",
    [
        { key: "response", label: "Response variable", value: "Yield" },
        { key: "predictor", label: "Predictor variable", value: "Fertilizer" }
    ],
    v => (
        "{{import}}\n" +
        "analysis_data <- data.frame(\n" +
        "  response = data[[" + rString(v.response) + "]],\n" +
        "  predictor = data[[" + rString(v.predictor) + "]]\n" +
        ")\n" +
        "analysis_data <- analysis_data[complete.cases(analysis_data), ]\n" +
        "if (!is.numeric(analysis_data$response) || !is.numeric(analysis_data$predictor)) stop('Both selected variables must be numeric.')\n" +
        "model <- lm(response ~ predictor, data = analysis_data)\n\n" +
        "par(mfrow = c(2, 2))\n" +
        "plot(model)\n" +
        "par(mfrow = c(1, 1))"
    )
);

addScript(
    30,
    "Residual vs Fitted Plot",
    "Check for nonlinearity and unequal variance in regression residuals.",
    "viz_diagnostics",
    [
        { key: "response", label: "Response variable", value: "Yield" },
        { key: "predictor", label: "Predictor variable", value: "Fertilizer" }
    ],
    v => (
        "{{import}}\n" +
        "library(ggplot2)\n\n" +
        "analysis_data <- data.frame(\n" +
        "  response = data[[" + rString(v.response) + "]],\n" +
        "  predictor = data[[" + rString(v.predictor) + "]]\n" +
        ")\n" +
        "analysis_data <- analysis_data[complete.cases(analysis_data), ]\n" +
        "if (!is.numeric(analysis_data$response) || !is.numeric(analysis_data$predictor)) stop('Both selected variables must be numeric.')\n" +
        "model <- lm(response ~ predictor, data = analysis_data)\n\n" +
        "diagnostics <- data.frame(Fitted = fitted(model), Residuals = residuals(model))\n\n" +
        "ggplot(diagnostics, aes(x = Fitted, y = Residuals)) +\n" +
        "  geom_point() +\n" +
        "  geom_hline(yintercept = 0, linetype = 'dashed', color = 'red') +\n" +
        "  labs(title = 'Residual vs Fitted Plot') +\n" +
        "  theme_minimal()"
    ),
    ["ggplot2"]
);

addScript(
    31,
    "Cook's Distance Plot",
    "Identify potentially influential observations in regression.",
    "viz_diagnostics",
    [
        { key: "response", label: "Response variable", value: "Yield" },
        { key: "predictor", label: "Predictor variable", value: "Fertilizer" }
    ],
    v => (
        "{{import}}\n" +
        "analysis_data <- data.frame(\n" +
        "  response = data[[" + rString(v.response) + "]],\n" +
        "  predictor = data[[" + rString(v.predictor) + "]]\n" +
        ")\n" +
        "analysis_data <- analysis_data[complete.cases(analysis_data), ]\n" +
        "if (!is.numeric(analysis_data$response) || !is.numeric(analysis_data$predictor)) stop('Both selected variables must be numeric.')\n" +
        "model <- lm(response ~ predictor, data = analysis_data)\n\n" +
        "plot(cooks.distance(model), type = 'h',\n" +
        "     main = \"Cook's Distance\",\n" +
        "     ylab = \"Cook's Distance\",\n" +
        "     xlab = 'Observation')\n\n" +
        "abline(h = 4 / nrow(analysis_data), col = 'red', lty = 2)"
    )
);

addScript(
    32,
    "Scale-Location Plot",
    "Check whether residual variance is approximately constant.",
    "viz_diagnostics",
    [
        { key: "response", label: "Response variable", value: "Yield" },
        { key: "predictor", label: "Predictor variable", value: "Fertilizer" }
    ],
    v => (
        "{{import}}\n" +
        "analysis_data <- data.frame(\n" +
        "  response = data[[" + rString(v.response) + "]],\n" +
        "  predictor = data[[" + rString(v.predictor) + "]]\n" +
        ")\n" +
        "analysis_data <- analysis_data[complete.cases(analysis_data), ]\n" +
        "if (!is.numeric(analysis_data$response) || !is.numeric(analysis_data$predictor)) stop('Both selected variables must be numeric.')\n" +
        "model <- lm(response ~ predictor, data = analysis_data)\n\n" +
        "plot(model, which = 3)"
    )
);

/* =========================================================
   9. VISUALIZATION: RELATIONSHIP AND MULTIVARIATE
   ========================================================= */

addScript(
    33,
    "Correlation Heatmap",
    "Visualize correlations among multiple numeric variables.",
    "viz_multivariate",
    [
        {
            key: "columns",
            label: "Numeric columns separated by commas",
            value: "Height, Weight, Yield"
        }
    ],
    v => (
        "{{import}}\n" +
        "library(ggplot2)\n" +
        "library(reshape2)\n\n" +
        "numeric_data <- data[c(" +
        v.columns.split(",").map(x => rString(x.trim())).join(", ") +
        ")]\n\n" +
        "cor_matrix <- cor(numeric_data, use = 'complete.obs')\n" +
        "cor_long <- melt(cor_matrix)\n\n" +
        "ggplot(cor_long, aes(Var1, Var2, fill = value)) +\n" +
        "  geom_tile(color = 'white') +\n" +
        "  geom_text(aes(label = round(value, 2))) +\n" +
        "  scale_fill_gradient2(low = 'blue', mid = 'white', high = 'red',\n" +
        "                       midpoint = 0, limits = c(-1, 1)) +\n" +
        "  labs(title = 'Correlation Heatmap', fill = 'Correlation') +\n" +
        "  theme_minimal()"
    ),
    ["ggplot2", "reshape2"]
);

addScript(
    34,
    "Scatterplot Matrix",
    "Examine pairwise relationships among numeric variables.",
    "viz_multivariate",
    [
        {
            key: "columns",
            label: "Numeric columns separated by commas",
            value: "Height, Weight, Yield"
        }
    ],
    v => (
        "{{import}}\n" +
        "library(GGally)\n\n" +
        "numeric_data <- data[c(" +
        v.columns.split(",").map(x => rString(x.trim())).join(", ") +
        ")]\n\n" +
        "ggpairs(numeric_data)"
    ),
    ["GGally"]
);

addScript(
    35,
    "PCA Biplot",
    "Explore multivariate patterns and variable contributions using PCA.",
    "viz_multivariate",
    [
        {
            key: "columns",
            label: "Numeric columns separated by commas",
            value: "Height, Weight, Yield"
        }
    ],
    v => (
        "{{import}}\n" +
        "library(factoextra)\n\n" +
        "numeric_data <- data[c(" +
        v.columns.split(",").map(x => rString(x.trim())).join(", ") +
        ")]\n\n" +
        "numeric_data <- na.omit(numeric_data)\n" +
        "pca_result <- prcomp(numeric_data, scale. = TRUE)\n\n" +
        "fviz_pca_biplot(pca_result,\n" +
        "                repel = TRUE,\n" +
        "                col.var = 'red',\n" +
        "                col.ind = 'darkgreen')"
    ),
    ["factoextra"]
);

addScript(
    36,
    "Cluster Dendrogram",
    "Visualize hierarchical clustering among observations.",
    "viz_multivariate",
    [
        {
            key: "columns",
            label: "Numeric columns separated by commas",
            value: "Height, Weight, Yield"
        }
    ],
    v => (
        "{{import}}\n" +
        "numeric_data <- data[c(" +
        v.columns.split(",").map(x => rString(x.trim())).join(", ") +
        ")]\n\n" +
        "numeric_data <- na.omit(numeric_data)\n" +
        "distance <- dist(scale(numeric_data))\n" +
        "cluster <- hclust(distance, method = 'ward.D2')\n\n" +
        "plot(cluster, main = 'Cluster Dendrogram',\n" +
        "     xlab = '', sub = '')"
    )
);

addScript(
    37,
    "Interaction Plot",
    "Visualize possible interactions between two treatment factors.",
    "viz_multivariate",
    [
        {
            key: "response",
            label: "Response variable",
            value: "Yield"
        },
        {
            key: "factor1",
            label: "First treatment factor",
            value: "Fertilizer"
        },
        {
            key: "factor2",
            label: "Second treatment factor",
            value: "Variety"
        }
    ],
    v => (
        "{{import}}\n" +
        "interaction.plot(\n" +
        "  x.factor = data[[" + rString(v.factor1) + "]],\n" +
        "  trace.factor = data[[" + rString(v.factor2) + "]],\n" +
        "  response = data[[" + rString(v.response) + "]],\n" +
        "  fun = mean,\n" +
        "  type = 'b',\n" +
        "  col = 1:5,\n" +
        "  xlab = " + rString(v.factor1) + ",\n" +
        "  ylab = " + rString(v.response) + ",\n" +
        "  trace.label = " + rString(v.factor2) + "\n" +
        ")"
    )
);

/* =========================================================
   10. VISUALIZATION: CROP AND AGRICULTURAL RESEARCH
   ========================================================= */

addScript(
    38,
    "Crop Growth Trend",
    "Track crop growth measurements across observation periods.",
    "viz_agriculture",
    [
        {
            key: "time",
            label: "Observation period",
            value: "Week"
        },
        {
            key: "growth",
            label: "Growth measurement",
            value: "Height"
        },
        {
            key: "group",
            label: "Treatment or variety",
            value: "Treatment"
        }
    ],
    v => (
        "{{import}}\n" +
        "library(ggplot2)\n\n" +
        "ggplot(data, aes(x = " + v.time + ", y = " + v.growth +
        ", color = " + v.group + ", group = " + v.group + ")) +\n" +
        "  stat_summary(fun = mean, geom = 'line', linewidth = 1) +\n" +
        "  stat_summary(fun = mean, geom = 'point', size = 2) +\n" +
        "  labs(title = 'Crop Growth Trend',\n" +
        "       x = " + rString(v.time) + ", y = " +
        rString(v.growth) + ", color = " + rString(v.group) + ") +\n" +
        "  theme_minimal()"
    ),
    ["ggplot2"]
);

addScript(
    39,
    "Crop Yield Comparison",
    "Compare crop yield across varieties or treatments.",
    "viz_agriculture",
    [
        {
            key: "group",
            label: "Variety or treatment",
            value: "Variety"
        },
        {
            key: "yield",
            label: "Yield variable",
            value: "Yield"
        }
    ],
    v => (
        "{{import}}\n" +
        "library(ggplot2)\n\n" +
        "ggplot(data, aes(x = " + v.group + ", y = " + v.yield + ")) +\n" +
        "  geom_boxplot(fill = 'darkseagreen') +\n" +
        "  labs(title = 'Crop Yield Comparison',\n" +
        "       x = " + rString(v.group) + ", y = " +
        rString(v.yield) + ") +\n" +
        "  theme_minimal()"
    ),
    ["ggplot2"]
);

addScript(
    40,
    "Treatment Mean with Confidence Interval",
    "Compare treatment means using 95% confidence intervals.",
    "viz_agriculture",
    [
        {
            key: "group",
            label: "Treatment variable",
            value: "Treatment"
        },
        {
            key: "response",
            label: "Response variable",
            value: "Yield"
        }
    ],
    v => (
        "{{import}}\n" +
        "library(ggplot2)\n\n" +
        "summary_data <- aggregate(\n" +
        "  data[[" + rString(v.response) + "]],\n" +
        "  by = list(Treatment = data[[" + rString(v.group) + "]]),\n" +
        "  FUN = function(x) c(\n" +
        "    Mean = mean(x, na.rm = TRUE),\n" +
        "    SD = sd(x, na.rm = TRUE),\n" +
        "    N = sum(!is.na(x))\n" +
        "  )\n" +
        ")\n\n" +
        "summary_data <- data.frame(\n" +
        "  Treatment = summary_data$Treatment,\n" +
        "  Mean = summary_data[[2]][, 'Mean'],\n" +
        "  SD = summary_data[[2]][, 'SD'],\n" +
        "  N = summary_data[[2]][, 'N']\n" +
        ")\n\n" +
        "summary_data$SE <- summary_data$SD / sqrt(summary_data$N)\n" +
        "summary_data$CI <- qt(0.975, summary_data$N - 1) * summary_data$SE\n\n" +
        "ggplot(summary_data, aes(x = Treatment, y = Mean)) +\n" +
        "  geom_col(fill = 'darkseagreen', width = 0.65) +\n" +
        "  geom_errorbar(aes(ymin = Mean - CI, ymax = Mean + CI), width = 0.2) +\n" +
        "  labs(title = 'Treatment Means with 95% Confidence Intervals') +\n" +
        "  theme_minimal()"
    ),
    ["ggplot2"]
);

addScript(
    41,
    "Germination Percentage",
    "Calculate and visualize germination percentage by treatment.",
    "viz_agriculture",
    [
        {
            key: "group",
            label: "Treatment or variety",
            value: "Treatment"
        },
        {
            key: "germinated",
            label: "Number germinated",
            value: "Germinated"
        },
        {
            key: "total",
            label: "Total seeds",
            value: "Total"
        }
    ],
    v => (
        "{{import}}\n" +
        "library(ggplot2)\n\n" +
        "data$Germination_Percentage <-\n" +
        "  (data[[" + rString(v.germinated) + "]] / data[[" +
        rString(v.total) + "]]) * 100\n\n" +
        "summary_data <- aggregate(\n" +
        "  Germination_Percentage ~ " + v.group + ",\n" +
        "  data = data,\n" +
        "  FUN = mean,\n" +
        "  na.rm = TRUE\n" +
        ")\n\n" +
        "ggplot(summary_data, aes(x = " + v.group +
        ", y = Germination_Percentage)) +\n" +
        "  geom_col(fill = 'darkseagreen') +\n" +
        "  labs(title = 'Germination Percentage',\n" +
        "       y = 'Germination (%)') +\n" +
        "  theme_minimal()"
    ),
    ["ggplot2"]
);

addScript(
    42,
    "Disease Severity Progression",
    "Monitor disease severity across observation dates.",
    "viz_agriculture",
    [
        {
            key: "time",
            label: "Observation time",
            value: "Week"
        },
        {
            key: "severity",
            label: "Disease severity",
            value: "Severity"
        },
        {
            key: "group",
            label: "Treatment",
            value: "Treatment"
        }
    ],
    v => (
        "{{import}}\n" +
        "library(ggplot2)\n\n" +
        "ggplot(data, aes(x = " + v.time + ", y = " + v.severity +
        ", color = " + v.group + ", group = " + v.group + ")) +\n" +
        "  stat_summary(fun = mean, geom = 'line', linewidth = 1) +\n" +
        "  stat_summary(fun = mean, geom = 'point', size = 2) +\n" +
        "  labs(title = 'Disease Severity Progression',\n" +
        "       x = " + rString(v.time) + ", y = " +
        rString(v.severity) + ") +\n" +
        "  theme_minimal()"
    ),
    ["ggplot2"]
);

addScript(
    43,
    "AUDPC Calculation",
    "Calculate the Area Under the Disease Progress Curve from repeated disease observations.",
    "viz_agriculture",
    [
        {
            key: "time",
            label: "Observation time variable",
            value: "Week"
        },
        {
            key: "severity",
            label: "Disease severity variable",
            value: "Severity"
        },
        {
            key: "group",
            label: "Treatment or sample group",
            value: "Treatment"
        }
    ],
    v => (
        "{{import}}\n" +
        "library(dplyr)\n\n" +
        "audpc_function <- function(time, severity) {\n" +
        "  ord <- order(time)\n" +
        "  time <- time[ord]\n" +
        "  severity <- severity[ord]\n" +
        "  sum(diff(time) * (head(severity, -1) + tail(severity, -1)) / 2)\n" +
        "}\n\n" +
        "audpc_results <- data %>%\n" +
        "  group_by(" + v.group + ") %>%\n" +
        "  summarise(\n" +
        "    AUDPC = audpc_function(" + v.time + ", " + v.severity + "),\n" +
        "    .groups = 'drop'\n" +
        "  )\n\n" +
        "print(audpc_results)"
    ),
    ["dplyr"]
);

addScript(
    44,
    "Dose-Response Curve",
    "Model the response to different application doses.",
    "viz_agriculture",
    [
        {
            key: "dose",
            label: "Dose variable",
            value: "Dose"
        },
        {
            key: "response",
            label: "Response variable",
            value: "Response"
        }
    ],
    v => (
        "{{import}}\n" +
        "library(ggplot2)\n" +
        "library(drc)\n\n" +
        "model <- drm(\n" +
        "  " + v.response + " ~ " + v.dose + ",\n" +
        "  data = data,\n" +
        "  fct = LL.4()\n" +
        ")\n\n" +
        "summary(model)\n\n" +
        "plot(model, type = 'all',\n" +
        "     main = 'Dose-Response Curve',\n" +
        "     xlab = " + rString(v.dose) + ",\n" +
        "     ylab = " + rString(v.response) + ")"
    ),
    ["ggplot2", "drc"]
);

addScript(
    45,
    "Phenological Growth Stages",
    "Visualize the duration or timing of crop growth stages.",
    "viz_agriculture",
    [
        {
            key: "stage",
            label: "Growth stage",
            value: "Stage"
        },
        {
            key: "days",
            label: "Days after planting",
            value: "Days"
        },
        {
            key: "group",
            label: "Crop variety",
            value: "Variety"
        }
    ],
    v => (
        "{{import}}\n" +
        "library(ggplot2)\n\n" +
        "ggplot(data, aes(x = " + v.days + ", y = " + v.stage +
        ", color = " + v.group + ")) +\n" +
        "  geom_point(size = 3) +\n" +
        "  labs(title = 'Phenological Growth Stages',\n" +
        "       x = 'Days After Planting', y = 'Growth Stage') +\n" +
        "  theme_minimal()"
    ),
    ["ggplot2"]
);

addScript(
    46,
    "Environmental Trend",
    "Plot temperature, humidity, rainfall, or other environmental measurements over time.",
    "viz_agriculture",
    [
        {
            key: "time",
            label: "Time variable",
            value: "Time"
        },
        {
            key: "variable",
            label: "Environmental variable",
            value: "Temperature"
        }
    ],
    v => (
        "{{import}}\n" +
        "library(ggplot2)\n\n" +
        "ggplot(data, aes(x = " + v.time + ", y = " + v.variable + ")) +\n" +
        "  geom_line(color = 'darkgreen', linewidth = 0.8) +\n" +
        "  geom_point(size = 1.5) +\n" +
        "  labs(title = 'Environmental Trend',\n" +
        "       x = " + rString(v.time) + ", y = " +
        rString(v.variable) + ") +\n" +
        "  theme_minimal()"
    ),
    ["ggplot2"]
);

addScript(
    47,
    "Faceted Treatment Growth",
    "Compare growth trends separately for each treatment or variety.",
    "viz_agriculture",
    [
        {
            key: "time",
            label: "Time variable",
            value: "Week"
        },
        {
            key: "response",
            label: "Growth variable",
            value: "Height"
        },
        {
            key: "group",
            label: "Treatment variable",
            value: "Treatment"
        },
        {
            key: "facet",
            label: "Variable for separate panels",
            value: "Variety"
        }
    ],
    v => (
        "{{import}}\n" +
        "library(ggplot2)\n\n" +
        "ggplot(data, aes(x = " + v.time + ", y = " + v.response +
        ", color = " + v.group + ", group = " + v.group + ")) +\n" +
        "  stat_summary(fun = mean, geom = 'line', linewidth = 1) +\n" +
        "  stat_summary(fun = mean, geom = 'point', size = 2) +\n" +
        "  facet_wrap(~ " + v.facet + ") +\n" +
        "  labs(title = 'Growth Trends by Group') +\n" +
        "  theme_minimal()"
    ),
    ["ggplot2"]
);

addScript(
    48,
    "Genotype by Environment Heatmap",
    "Visualize genotype performance across different environments.",
    "viz_agriculture",
    [
        {
            key: "genotype",
            label: "Genotype variable",
            value: "Genotype"
        },
        {
            key: "environment",
            label: "Environment variable",
            value: "Environment"
        },
        {
            key: "response",
            label: "Performance variable",
            value: "Yield"
        }
    ],
    v => (
        "{{import}}\n" +
        "library(ggplot2)\n" +
        "library(dplyr)\n\n" +
        "summary_data <- data %>%\n" +
        "  group_by(" + v.genotype + ", " + v.environment + ") %>%\n" +
        "  summarise(Mean = mean(" + v.response +
        ", na.rm = TRUE), .groups = 'drop')\n\n" +
        "ggplot(summary_data, aes(x = " + v.environment +
        ", y = " + v.genotype + ", fill = Mean)) +\n" +
        "  geom_tile(color = 'white') +\n" +
        "  geom_text(aes(label = round(Mean, 2))) +\n" +
        "  scale_fill_gradient(low = 'white', high = 'darkgreen') +\n" +
        "  labs(title = 'Genotype by Environment Heatmap', fill = 'Mean') +\n" +
        "  theme_minimal()"
    ),
    ["ggplot2", "dplyr"]
);

addScript(
    49,
    "GGE Biplot",
    "Perform genotype plus genotype-by-environment analysis for multi-environment trials.",
    "viz_agriculture",
    [
        {
            key: "genotype",
            label: "Genotype variable",
            value: "Genotype"
        },
        {
            key: "environment",
            label: "Environment variable",
            value: "Environment"
        },
        {
            key: "response",
            label: "Response variable",
            value: "Yield"
        }
    ],
    v => (
        "{{import}}\n" +
        "library(metan)\n\n" +
        "gge_data <- data %>%\n" +
        "  group_by(" + v.genotype + ", " + v.environment + ") %>%\n" +
        "  summarise(" + v.response + " = mean(" + v.response +
        ", na.rm = TRUE), .groups = 'drop')\n\n" +
        "gge_model <- gge(\n" +
        "  gge_data,\n" +
        "  env = " + rString(v.environment) + ",\n" +
        "  gen = " + rString(v.genotype) + ",\n" +
        "  resp = " + rString(v.response) + "\n" +
        ")\n\n" +
        "plot(gge_model)"
    ),
    ["metan", "dplyr"]
);

/* =========================================================
   11. VISUALIZATION: QUALITY CONTROL AND SPECIALIZED
   ========================================================= */

addScript(
    50,
    "Individuals Control Chart",
    "Monitor individual measurements over time.",
    "viz_quality",
    [
        {
            key: "variable",
            label: "Measurement variable",
            value: "Weight"
        }
    ],
    v => (
        "{{import}}\n" +
        "library(qcc)\n\n" +
        "x <- data[[" + rString(v.variable) + "]]\n" +
        "x <- na.omit(x)\n\n" +
        "qcc(x, type = 'xbar.one',\n" +
        "    title = 'Individuals Control Chart')"
    ),
    ["qcc"]
);

addScript(
    51,
    "X-bar and R Control Chart",
    "Monitor process averages and variation using subgroup data.",
    "viz_quality",
    [
        {
            key: "variable",
            label: "Measurement variable",
            value: "Weight"
        },
        {
            key: "group",
            label: "Subgroup variable",
            value: "Batch"
        }
    ],
    v => (
        "{{import}}\n" +
        "library(qcc)\n\n" +
        "data$Subgroup <- as.factor(data[[" + rString(v.group) + "]])\n\n" +
        "subgroups <- split(\n" +
        "  data[[" + rString(v.variable) + "]],\n" +
        "  data$Subgroup\n" +
        ")\n\n" +
        "subgroups <- lapply(subgroups, function(x) x[!is.na(x)])\n" +
        "subgroups <- subgroups[lengths(subgroups) > 0]\n\n" +
        "qcc(subgroups, type = 'xbar')\n" +
        "qcc(subgroups, type = 'R')"
    ),
    ["qcc"]
);

addScript(
    52,
    "Pareto Chart",
    "Identify the most frequent causes of defects or problems.",
    "viz_quality",
    [
        {
            key: "variable",
            label: "Defect or cause variable",
            value: "Defect"
        }
    ],
    v => (
        "{{import}}\n" +
        "library(qcc)\n\n" +
        "freq <- table(data[[" + rString(v.variable) + "]])\n\n" +
        "pareto.chart(freq,\n" +
        "             main = 'Pareto Chart',\n" +
        "             ylab = 'Frequency')"
    ),
    ["qcc"]
);

addScript(
    53,
    "Volcano Plot",
    "Display effect size against statistical significance from a comparison analysis.",
    "viz_quality",
    [
        { key: "effect", label: "Effect size or log fold-change variable", value: "log2FC" },
        { key: "pvalue", label: "P-value variable", value: "PValue" }
    ],
    v => (
        "{{import}}\n" +
        "library(ggplot2)\n\n" +
        "plot_data <- data.frame(\n" +
        "  effect = data[[" + rString(v.effect) + "]],\n" +
        "  pvalue = data[[" + rString(v.pvalue) + "]]\n" +
        ")\n" +
        "if (!is.numeric(plot_data$effect) || !is.numeric(plot_data$pvalue)) {\n" +
        "  stop('Effect size and p-value columns must be numeric.')\n" +
        "}\n" +
        "plot_data <- plot_data[complete.cases(plot_data), ]\n" +
        "if (any(plot_data$pvalue < 0 | plot_data$pvalue > 1)) {\n" +
        "  stop('P-values must be between 0 and 1.')\n" +
        "}\n" +
        "plot_data$neg_log10_p <- -log10(pmax(plot_data$pvalue, .Machine$double.xmin))\n\n" +
        "ggplot(plot_data, aes(x = effect, y = neg_log10_p)) +\n" +
        "  geom_point(alpha = 0.7) +\n" +
        "  geom_hline(yintercept = -log10(0.05), linetype = 'dashed', color = 'red') +\n" +
        "  labs(title = 'Volcano Plot', x = " + rString(v.effect) + ", y = '-log10(p-value)') +\n" +
        "  theme_minimal()"
    ),
    ["ggplot2"]
);

addScript(
    54,
    "Missing Data Visualization",
    "Visualize patterns of missing observations.",
    "viz_quality",
    [],
    v => (
        "{{import}}\n" +
        "library(naniar)\n\n" +
        "vis_miss(data)\n\n" +
        "gg_miss_var(data)"
    ),
    ["naniar"]
);

addScript(
    55,
    "Postharvest Quality Trend",
    "Monitor postharvest quality measurements over storage time.",
    "viz_quality",
    [
        {
            key: "time",
            label: "Storage time",
            value: "Day"
        },
        {
            key: "quality",
            label: "Quality variable",
            value: "Firmness"
        },
        {
            key: "group",
            label: "Treatment or storage condition",
            value: "Treatment"
        }
    ],
    v => (
        "{{import}}\n" +
        "library(ggplot2)\n\n" +
        "ggplot(data, aes(x = " + v.time + ", y = " + v.quality +
        ", color = " + v.group + ", group = " + v.group + ")) +\n" +
        "  stat_summary(fun = mean, geom = 'line', linewidth = 1) +\n" +
        "  stat_summary(fun = mean, geom = 'point', size = 2) +\n" +
        "  labs(title = 'Postharvest Quality Trend') +\n" +
        "  theme_minimal()"
    ),
    ["ggplot2"]
);

/* =========================================================
   12. AGRICULTURAL RESEARCH SCRIPTS
   ========================================================= */

addScript(
    56,
    "Plant Growth Monitoring",
    "Summarize plant growth measurements by treatment.",
    "agriculture",
    [
        {
            key: "group",
            label: "Treatment variable",
            value: "Treatment"
        },
        {
            key: "height",
            label: "Plant height variable",
            value: "Height"
        }
    ],
    v => (
        "{{import}}\n" +
        "aggregate(\n" +
        "  data[[" + rString(v.height) + "]],\n" +
        "  by = list(Treatment = data[[" + rString(v.group) + "]]),\n" +
        "  FUN = function(x) {\n" +
        "    c(\n" +
        "      Mean = mean(x, na.rm = TRUE),\n" +
        "      SD = sd(x, na.rm = TRUE),\n" +
        "      Min = min(x, na.rm = TRUE),\n" +
        "      Max = max(x, na.rm = TRUE)\n" +
        "    )\n" +
        "  }\n" +
        ")"
    )
);

addScript(
    57,
    "Microbial Count Summary",
    "Summarize microbial counts across samples or treatments.",
    "agriculture",
    [
        {
            key: "group",
            label: "Treatment or sample group",
            value: "Treatment"
        },
        {
            key: "count",
            label: "Microbial count variable",
            value: "Microbial_Count"
        }
    ],
    v => (
        "{{import}}\n" +
        "aggregate(\n" +
        "  data[[" + rString(v.count) + "]],\n" +
        "  by = list(Group = data[[" + rString(v.group) + "]]),\n" +
        "  FUN = function(x) {\n" +
        "    c(\n" +
        "      Mean = mean(x, na.rm = TRUE),\n" +
        "      SD = sd(x, na.rm = TRUE),\n" +
        "      Median = median(x, na.rm = TRUE)\n" +
        "    )\n" +
        "  }\n" +
        ")"
    )
);

/* =========================================================
   13. SCRIPT CUSTOMIZATION
   ========================================================= */

function generateScriptCode(script, values = {}) {
    const defaults = {};

    script.fields.forEach(field => {
        defaults[field.key] = field.value;
    });

    const settings = {
        ...defaults,
        ...values
    };

    let code = script.code(settings);

    const importCode = rImport(
        getActiveDatasetFilename(),
        "data"
    );

    code = code.replace(/\{\{import\}\}\n?/g, importCode);

    return code;
}

function getFieldValues() {
    const values = {};

    document.querySelectorAll(".custom-field").forEach(input => {
        values[input.dataset.key] = input.value;
    });

    return values;
}

function getDatasetColumns() {
    return uploadedDatasetColumns;
}


function isVariableField(field) {
    const variableKeys = [
        "variable", "group", "x", "y", "response", "predictor",
        "factor1", "factor2", "time", "growth", "fill", "facet",
        "genotype", "environment", "subject", "treatment",
        "stage", "days", "yield", "germinated", "total",
        "severity", "dose", "quality", "effect", "pvalue",
        "height", "count", "var1", "var2", "gene", "gene_id",
        "protein_id", "band_intensity", "location", "domain",
        "log2fc", "padj", "baseMean", "expression",

        "before", "after", "covariate", "row", "column",
        "response1", "response2", "measurement", "control",
        "sample", "sample_id", "replicate", "block",
        "condition", "category", "class", "value", "score",
        "weight", "age", "length", "width", "diameter",
        "temperature", "humidity", "rainfall", "ph",
        "nitrogen", "phosphorus", "potassium", "variety",
        "cultivar", "species", "organism", "location_id",
        "date", "month", "year", "week", "day", "rep",
        "id", "reference", "control_group", "comparison"
    ];

    return variableKeys.includes(
        String(field.key).toLowerCase()
    );
}


function renderCustomization(script) {
    if (!customization) return;

    customization.innerHTML = "";

    if (!script.fields || script.fields.length === 0) {
        customization.innerHTML =
            '<p class="empty-message">No customization needed for this script.</p>';
        return;
    }

    const columns = getDatasetColumns();

    script.fields.forEach(field => {
        const wrapper = document.createElement("div");
        wrapper.className = "custom-field-wrapper";

        const label = document.createElement("label");
        label.textContent = field.label;

        let input;

        if (columns.length > 0 && isVariableField(field)) {
            input = document.createElement("select");

            input.innerHTML =
                '<option value="">Select a variable</option>';

            columns.forEach(column => {
                const option = document.createElement("option");
                option.value = column;
                option.textContent = column;
                input.appendChild(option);
            });

            const matchingColumn = columns.find(
                column =>
                    column.toLowerCase() ===
                    String(field.value).toLowerCase()
            );

            if (matchingColumn) {
                input.value = matchingColumn;
            }

        } else {
            input = document.createElement("input");
            input.type = "text";
            input.value = field.value;
        }

        input.id = "field_" + field.key;
        input.className = "custom-field";
        input.dataset.key = field.key;

        input.addEventListener("change", updateCode);
        input.addEventListener("input", updateCode);

        wrapper.appendChild(label);
        wrapper.appendChild(input);

        customization.appendChild(wrapper);
    });
}

/* =========================================================
   SELECT AND OPEN A SCRIPT
   ========================================================= */

function selectScript(script) {
    if (!script) return;

    activeScript = script;

    if (scriptTitle) {
        scriptTitle.textContent = script.title;
    }

    if (scriptDescription) {
        scriptDescription.textContent = script.description;
    }

    if (favoriteBtn) {
        favoriteBtn.disabled = false;
        updateFavoriteButton();
    }

    renderCustomization(script);
    updateCode();

    const explanation = document.getElementById("codeExplanation");

    if (explanation) {
        explanation.innerHTML = `
            <p>${escapeHTML(script.description)}</p>
            <p>
                This script belongs to the
                <strong>${escapeHTML(categoryLabels[script.category] || script.category)}</strong>
                category.
            </p>
            <p>Review the generated R code and customize its variables before using it.</p>
        `;
    }

    document.querySelectorAll(".script-card").forEach(card => {
        card.classList.toggle(
            "selected",
            String(card.dataset.id) === String(script.id)
        );
    });

    showStatus(script.title + " selected successfully.");
}

/* =========================================================
   14. DISPLAY CODE
   ========================================================= */

function updateCode() {
    if (!activeScript) return;

    const values = getFieldValues();

    currentCode = generateScriptCode(
        activeScript,
        values
    );

    if (editor) {
        editor.value = currentCode;
    }

    if (codePreview) {
        codePreview.textContent = currentCode;

        if (window.Prism) {
            Prism.highlightElement(codePreview);
        }
    }

    const hasCode = currentCode.trim().length > 0;

    if (copyBtn) {
        copyBtn.disabled = !hasCode;
    }

    if (downloadBtn) {
        downloadBtn.disabled = !hasCode;
    }
}

/* =========================================================
   15. FAVORITES
   ========================================================= */

function isFavorite(id) {
    return favorites.includes(id);
}

function updateFavoriteButton() {
    if (!favoriteBtn || !activeScript) return;

    favoriteBtn.textContent = isFavorite(activeScript.id)
        ? "★ Remove Favorite"
        : "☆ Add to Favorites";
}

if (favoriteBtn) {
    favoriteBtn.addEventListener("click", () => {
        if (!activeScript) return;

        if (isFavorite(activeScript.id)) {
            favorites = favorites.filter(
                id => id !== activeScript.id
            );
        } else {
            favorites.push(activeScript.id);
        }

        saveFavorites();
        updateFavoriteButton();
        renderScripts();

        showStatus("Favorites updated.");
    });
}

if (favoritesBtn) {
    favoritesBtn.addEventListener("click", () => {
        if (packageLibraryView) packageLibraryView.hidden = true;
        if (searchInput && searchInput.parentElement) searchInput.parentElement.hidden = false;
        if (scriptList) scriptList.hidden = false;
        if (editor) editor.hidden = false;
        document.querySelectorAll('.category[data-category]').forEach(button => button.classList.remove("active"));
        activeCategory = "all";
        showingFavorites = !showingFavorites;

        favoritesBtn.classList.toggle(
            "active",
            showingFavorites
        );

        renderScripts();
    });
}

/* =========================================================
   16. CATEGORY FILTERS
   ========================================================= */

function createVisualizationSubcategories() {
    const visualizationButton = document.querySelector(
        '.category[data-category="visualization"]'
    );

    if (!visualizationButton) return;

    const parent = visualizationButton.parentElement;

    const wrapper = document.createElement("div");
    wrapper.className = "visualization-subcategories";

    visualizationCategories.forEach(category => {
        const button = document.createElement("button");

        button.className = "category visualization-subcategory";
        button.dataset.category = category.key;
        button.textContent = category.label;

        wrapper.appendChild(button);
    });

    visualizationButton.insertAdjacentElement(
        "afterend",
        wrapper
    );

    visualizationButton.dataset.category = "visualization-parent";
    visualizationButton.textContent = "Visualization";

    visualizationButton.addEventListener("click", () => {
        wrapper.classList.toggle("expanded");
    });

    const style = document.createElement("style");

    style.textContent = `
        .visualization-subcategories {
            display: none;
            padding-left: 14px;
            margin: 4px 0 8px;
        }

        .visualization-subcategories.expanded {
            display: block;
        }

        .visualization-subcategory {
            display: block;
            width: 100%;
            text-align: left;
            font-size: 0.9em;
            margin: 3px 0;
        }

        .visualization-subcategory.active {
            font-weight: 600;
        }

        .script-card.selected {
            outline: 2px solid var(--primary-color, #3b7d50);
        }

        .custom-field-wrapper {
            display: flex;
            flex-direction: column;
            gap: 5px;
            margin-bottom: 12px;
        }

        .custom-field-wrapper input {
            width: 100%;
            box-sizing: border-box;
            padding: 9px;
        }

        .customization-empty {
            opacity: 0.7;
            font-size: 0.9em;
        }
    `;

    document.head.appendChild(style);
}

function setCategory(category) {
    activeCategory = category;
    showingFavorites = false;

    document.querySelectorAll(".category").forEach(button => {
        button.classList.toggle(
            "active",
            button.dataset.category === category
        );
    });

    if (favoritesBtn) favoritesBtn.classList.remove("active");

    const isPackageLibrary = category === "package-library";
    if (packageLibraryView) packageLibraryView.hidden = !isPackageLibrary;
    if (searchInput && searchInput.parentElement) {
        searchInput.parentElement.hidden = isPackageLibrary;
    }
    if (scriptList) scriptList.hidden = isPackageLibrary;
    if (editor) editor.hidden = isPackageLibrary;

    if (isPackageLibrary) {
        renderPackageLibrary();
    } else {
        renderScripts();
    }
}

const agroCodePackages = [
    {name:"ggplot2", category:"Data Visualization", source:"CRAN", purpose:"Create polished, customizable statistical graphics using a layered grammar of graphics.", when:"Use it for histograms, boxplots, scatterplots, bar charts, line graphs, and publication-ready figures.", install:'install.packages("ggplot2")', example:'library(ggplot2)\nggplot(data, aes(x = group, y = value)) +\n  geom_boxplot() +\n  theme_minimal()', url:"https://ggplot2.tidyverse.org/"},
    {name:"dplyr", category:"Data Manipulation", source:"CRAN", purpose:"A consistent set of tools for selecting, filtering, arranging, and summarizing data frames.", when:"Use it when cleaning datasets, creating grouped summaries, or preparing variables for analysis.", install:'install.packages("dplyr")', example:'library(dplyr)\ndata |>\n  filter(!is.na(value)) |>\n  group_by(group) |>\n  summarise(mean_value = mean(value))', url:"https://dplyr.tidyverse.org/"},
    {name:"tidyr", category:"Data Manipulation", source:"CRAN", purpose:"Helps organize data by reshaping, separating, and combining columns.", when:"Use it to convert wide data to long format or handle missing and nested values.", install:'install.packages("tidyr")', example:'library(tidyr)\ndata_long <- pivot_longer(data, cols = -sample, names_to = "variable", values_to = "value")', url:"https://tidyr.tidyverse.org/"},
    {name:"readxl", category:"Data Import", source:"CRAN", purpose:"Reads Excel workbooks directly into R without requiring Excel to be installed.", when:"Use it to import .xls and .xlsx research datasets.", install:'install.packages("readxl")', example:'library(readxl)\ndata <- read_excel("data.xlsx", sheet = 1)', url:"https://readxl.tidyverse.org/"},
    {name:"readr", category:"Data Import", source:"CRAN", purpose:"Imports rectangular text data such as CSV and tab-delimited files.", when:"Use it for fast and consistent import of CSV or TSV datasets.", install:'install.packages("readr")', example:'library(readr)\ndata <- read_csv("data.csv")', url:"https://readr.tidyverse.org/"},
    {name:"janitor", category:"Data Cleaning", source:"CRAN", purpose:"Provides convenient functions for cleaning column names and examining tabular data.", when:"Use it at the beginning of a data-cleaning workflow, especially for inconsistent column names and frequency tables.", install:'install.packages("janitor")', example:'library(janitor)\ndata <- data |> clean_names()\ntabyl(data, group)', url:"https://sfirke.github.io/janitor/"},
    {name:"skimr", category:"Exploratory Data Analysis", source:"CRAN", purpose:"Creates compact, informative summaries of variables in a dataset.", when:"Use it to quickly inspect distributions, missing values, and data types before analysis.", install:'install.packages("skimr")', example:'library(skimr)\nskim(data)', url:"https://docs.ropensci.org/skimr/"},
    {name:"psych", category:"Descriptive Statistics", source:"CRAN", purpose:"Provides tools for descriptive statistics, correlation, reliability, and psychometric analysis.", when:"Use it for descriptive summaries, correlation matrices, and scale reliability analysis.", install:'install.packages("psych")', example:'library(psych)\ndescribe(data)', url:"https://cran.r-project.org/package=psych"},
    {name:"car", category:"Statistical Analysis", source:"CRAN", purpose:"Contains applied regression utilities, including tests and diagnostic tools.", when:"Use it for variance inflation factors, regression diagnostics, and analysis of covariance.", install:'install.packages("car")', example:'library(car)\n vif(model)', url:"https://cran.r-project.org/package=car"},
    {name:"lmtest", category:"Statistical Analysis", source:"CRAN", purpose:"Provides diagnostic tests and tools for linear regression models.", when:"Use it for tests such as Breusch-Pagan and Durbin-Watson.", install:'install.packages("lmtest")', example:'library(lmtest)\nbptest(model)\ndwtest(model)', url:"https://cran.r-project.org/package=lmtest"},
    {name:" agricolae".trim(), category:"Agricultural Research", source:"CRAN", purpose:"Supports experimental designs and agricultural data analysis, including mean-comparison procedures.", when:"Use it for agricultural experiments, treatment comparisons, and design-related analyses.", install:'install.packages("agricolae")', example:'library(agricolae)\nmodel <- aov(response ~ treatment, data = data)\nHSD.test(model, "treatment")', url:"https://cran.r-project.org/package=agricolae"},
    {name:"lme4", category:"Agricultural Research", source:"CRAN", purpose:"Fits linear and generalized linear mixed-effects models.", when:"Use it when observations have grouped, repeated, block, site, or other random-effect structures.", install:'install.packages("lme4")', example:'library(lme4)\nmodel <- lmer(response ~ treatment + (1 | block), data = data)', url:"https://cran.r-project.org/package=lme4"},
    {name:"vegan", category:"Ecology & Biodiversity", source:"CRAN", purpose:"Provides tools for community ecology, diversity indices, and multivariate ecological analysis.", when:"Use it for species/community data, diversity analysis, ordination, and ecological distance methods.", install:'install.packages("vegan")', example:'library(vegan)\ndiversity(comm_matrix)\nord <- metaMDS(comm_matrix)', url:"https://cran.r-project.org/package=vegan"},
    {name:"sf", category:"Mapping & GIS", source:"CRAN", purpose:"Provides simple features support for working with geographic vector data.", when:"Use it to read shapefiles, join spatial data, and create municipality or province maps.", install:'install.packages("sf")', example:'library(sf)\nmap_data <- st_read("municipalities.shp")', url:"https://r-spatial.github.io/sf/"},
    {name:"terra", category:"Mapping & GIS", source:"CRAN", purpose:"Works with raster and vector spatial data, including large geographic datasets.", when:"Use it for raster maps, satellite imagery, and spatial environmental data.", install:'install.packages("terra")', example:'library(terra)\nr <- rast("raster.tif")\nplot(r)', url:"https://rspatial.github.io/terra/"},
    {name:"pheatmap", category:"Molecular Biology & Omics", source:"CRAN", purpose:"Creates heatmaps with clustering and row or column annotations.", when:"Use it to visualize gene expression, protein abundance, or other matrix-style measurements.", install:'install.packages("pheatmap")', example:'library(pheatmap)\npheatmap(expression_matrix, scale = "row")', url:"https://cran.r-project.org/package=pheatmap"},
    {name:"DESeq2", category:"Molecular Biology & Omics", source:"Bioconductor", purpose:"Performs differential analysis of count data, commonly from RNA-sequencing experiments.", when:"Use it for count-based gene expression comparisons with biological replicates and an appropriate experimental design.", install:'if (!requireNamespace("BiocManager", quietly = TRUE)) install.packages("BiocManager")\nBiocManager::install("DESeq2")', example:'library(DESeq2)\ndds <- DESeqDataSetFromMatrix(countData, colData, design = ~ condition)\ndds <- DESeq(dds)\nresults(dds)', url:"https://bioconductor.org/packages/DESeq2/"},
    {name:"edgeR", category:"Molecular Biology & Omics", source:"Bioconductor", purpose:"Analyzes differential expression of replicated count data using empirical Bayes methods.", when:"Use it for RNA-seq or other count-based expression studies.", install:'if (!requireNamespace("BiocManager", quietly = TRUE)) install.packages("BiocManager")\nBiocManager::install("edgeR")', example:'library(edgeR)\ny <- DGEList(counts = count_matrix, group = group)\ny <- calcNormFactors(y)', url:"https://bioconductor.org/packages/edgeR/"},
    {name:"randomForest", category:"Machine Learning", source:"CRAN", purpose:"Builds classification and regression models using ensembles of decision trees.", when:"Use it for prediction, variable-importance exploration, and nonlinear relationships.", install:'install.packages("randomForest")', example:'library(randomForest)\nfit <- randomForest(target ~ ., data = training_data)', url:"https://cran.r-project.org/package=randomForest"},
    {name:"caret", category:"Machine Learning", source:"CRAN", purpose:"Provides a unified framework for training and evaluating predictive models.", when:"Use it for resampling, model comparison, preprocessing, and tuning workflows.", install:'install.packages("caret")', example:'library(caret)\nfit <- train(target ~ ., data = data, method = "rf")', url:"https://topepo.github.io/caret/"}
];

function renderPackageLibrary() {
    if (!packageLibraryView) return;
    const groups = ["All Packages", ...new Set(agroCodePackages.map(pkg => pkg.category))];
    const currentFilter = packageLibraryView.dataset.filter || "All Packages";
    packageLibraryView.innerHTML = `
      <div class="package-library-heading">
        <span class="eyebrow">R RESOURCES</span>
        <h2>R Package Library</h2>
        <p>Discover packages for data preparation, statistical analysis, agricultural research, mapping, and molecular biology.</p>
      </div>
      <div class="package-library-tools">
        <input type="search" id="packageSearch" placeholder="Search package name or purpose..." aria-label="Search R packages">
        <select id="packageCategoryFilter" aria-label="Filter packages by category">${groups.map(group => `<option value="${escapeHTML(group)}" ${group === currentFilter ? "selected" : ""}>${escapeHTML(group)}</option>`).join("")}</select>
      </div>
      <div class="package-library-count" id="packageCount"></div>
      <div class="package-grid" id="packageGrid"></div>
      <p class="package-library-note"><strong>Note:</strong> AgroCode provides installation commands; run them in your own R or RStudio console. Some packages require Bioconductor or system dependencies. Check the official documentation for version and platform requirements.</p>`;

    const search = packageLibraryView.querySelector("#packageSearch");
    const filter = packageLibraryView.querySelector("#packageCategoryFilter");
    const grid = packageLibraryView.querySelector("#packageGrid");
    const count = packageLibraryView.querySelector("#packageCount");

    function drawPackages() {
        const term = search.value.toLowerCase().trim();
        const selected = filter.value;
        packageLibraryView.dataset.filter = selected;
        const matches = agroCodePackages.filter(pkg =>
            (selected === "All Packages" || pkg.category === selected) &&
            [pkg.name, pkg.category, pkg.purpose, pkg.when].join(" ").toLowerCase().includes(term)
        );
        count.textContent = `${matches.length} package${matches.length === 1 ? "" : "s"} found`;
        grid.innerHTML = matches.length ? matches.map(pkg => `
          <article class="package-card">
            <div class="package-card-top"><div><h3>${escapeHTML(pkg.name)}</h3><span class="package-source">${escapeHTML(pkg.source)}</span></div><span class="package-category">${escapeHTML(pkg.category)}</span></div>
            <p class="package-purpose">${escapeHTML(pkg.purpose)}</p>
            <p class="package-when"><strong>When to use:</strong> ${escapeHTML(pkg.when)}</p>
            <details class="package-example"><summary>View basic R example</summary><pre><code>${escapeHTML(pkg.example)}</code></pre></details>
            <div class="package-install-label">Installation command</div>
            <pre class="package-install-code"><code>${escapeHTML(pkg.install)}</code></pre>
            <div class="package-card-actions"><button type="button" class="package-copy-btn" data-package-copy="${escapeHTML(pkg.name)}">Copy install command</button><a href="${escapeHTML(pkg.url)}" target="_blank" rel="noopener noreferrer">Official documentation ↗</a></div>
          </article>`).join("") : '<p class="empty-results">No packages match your search.</p>';
    }
    search.addEventListener("input", drawPackages);
    filter.addEventListener("change", drawPackages);
    grid.addEventListener("click", event => {
        const button = event.target.closest("[data-package-copy]");
        if (!button) return;
        const pkg = agroCodePackages.find(item => item.name === button.dataset.packageCopy);
        if (!pkg) return;
        if (navigator.clipboard && navigator.clipboard.writeText) {
            navigator.clipboard.writeText(pkg.install).then(() => {
                button.textContent = "Copied!";
                setTimeout(() => button.textContent = "Copy install command", 1500);
            }).catch(() => showPackageCopyFallback(pkg.install, button));
        } else {
            showPackageCopyFallback(pkg.install, button);
        }
    });
    drawPackages();
}

function showPackageCopyFallback(text, button) {
    const area = document.createElement("textarea");
    area.value = text;
    area.style.position = "fixed";
    area.style.opacity = "0";
    document.body.appendChild(area);
    area.select();
    try { document.execCommand("copy"); button.textContent = "Copied!"; }
    catch (error) { button.textContent = "Select command manually"; }
    area.remove();
}


/* =========================================================
   AGROCODE GUIDE — REGISTRY-BASED ANALYSIS GUIDE
   Automatically covers registered scripts.
   ========================================================= */

(function initializeAgroCodeGuide() {

    if (document.getElementById("agroCodeGuideBtn")) return;

    const guideButton = document.createElement("button");
    guideButton.id = "agroCodeGuideBtn";
    guideButton.className = "category";
    guideButton.type = "button";
    guideButton.innerHTML = "📖 Guide";

    const favoritesButton = document.getElementById("favoritesBtn");

    if (favoritesButton && favoritesButton.parentElement) {
        favoritesButton.parentElement.insertBefore(
            guideButton,
            favoritesButton
        );
    } else {
        const categoryContainer = document.querySelector(".sidebar");
        if (categoryContainer) {
            categoryContainer.appendChild(guideButton);
        }
    }

    const guideModal = document.createElement("div");
    guideModal.id = "agroCodeGuideModal";
    guideModal.style.display = "none";

    guideModal.innerHTML = `
        <div class="agro-guide-overlay">
            <div class="agro-guide-window">

                <div class="agro-guide-header">
                    <div>
                        <h2>AgroCode Guide</h2>
                        <p>Understand the requirements of every analysis.</p>
                    </div>
                    <button id="agroGuideClose" type="button">×</button>
                </div>

                <div class="agro-guide-coverage">
                    <strong id="agroGuideCoverage"></strong>
                    <span>registered scripts covered by this Guide</span>
                </div>

                <input
                    id="agroGuideSearch"
                    type="text"
                    placeholder="Search analysis or visualization..."
                >

                <div class="agro-guide-layout">

                    <div class="agro-guide-list">
                        <div id="agroGuideResults"></div>
                    </div>

                    <div class="agro-guide-detail">
                        <div id="agroGuideDetails">
                            <h3>Select an analysis</h3>
                            <p>
                                Search or select an analysis on the left
                                to see its requirements.
                            </p>
                        </div>
                    </div>

                </div>

            </div>
        </div>
    `;

    document.body.appendChild(guideModal);

    const guideStyle = document.createElement("style");

    guideStyle.textContent = `
        #agroCodeGuideModal {
            position: fixed;
            inset: 0;
            z-index: 99999;
        }

        .agro-guide-overlay {
            position: fixed;
            inset: 0;
            background: rgba(0,0,0,0.65);
            display: flex;
            align-items: center;
            justify-content: center;
            padding: 20px;
        }

        .agro-guide-window {
            background: var(--card-bg, #ffffff);
            color: var(--text-color, #222);
            width: min(1100px, 96vw);
            height: min(780px, 90vh);
            border-radius: 16px;
            display: flex;
            flex-direction: column;
            overflow: hidden;
            box-shadow: 0 15px 50px rgba(0,0,0,0.25);
        }

        .agro-guide-header {
            padding: 20px;
            display: flex;
            justify-content: space-between;
            align-items: center;
            border-bottom: 1px solid rgba(128,128,128,0.25);
        }

        .agro-guide-header h2 {
            margin: 0;
        }

        .agro-guide-header p {
            margin: 5px 0 0;
            opacity: 0.7;
        }

        #agroGuideClose {
            font-size: 28px;
            border: none;
            background: transparent;
            cursor: pointer;
            color: inherit;
        }

        .agro-guide-coverage {
            padding: 12px 20px;
            display: flex;
            gap: 8px;
            align-items: center;
            font-size: 0.9em;
        }

        #agroGuideSearch {
            margin: 0 20px 15px;
            width: calc(100% - 40px);
            box-sizing: border-box;
            padding: 12px;
            border-radius: 8px;
            border: 1px solid #888;
        }

        .agro-guide-layout {
            display: grid;
            grid-template-columns: 300px 1fr;
            flex: 1;
            min-height: 0;
        }

        .agro-guide-list {
            overflow-y: auto;
            border-right: 1px solid rgba(128,128,128,0.25);
            padding: 10px;
        }

        .agro-guide-item {
            width: 100%;
            display: block;
            text-align: left;
            padding: 12px;
            margin-bottom: 5px;
            border: none;
            border-radius: 8px;
            cursor: pointer;
            background: transparent;
            color: inherit;
        }

        .agro-guide-item:hover,
        .agro-guide-item.selected {
            background: rgba(60,140,90,0.15);
        }

        .agro-guide-item small {
            display: block;
            margin-top: 4px;
            opacity: 0.7;
        }

        .agro-guide-detail {
            padding: 24px;
            overflow-y: auto;
        }

        .agro-guide-detail h3 {
            margin-top: 0;
        }

        .agro-guide-detail h4 {
            margin-top: 24px;
            margin-bottom: 8px;
        }

        .agro-guide-section {
            margin-bottom: 18px;
        }

        .agro-guide-example {
            overflow-x: auto;
            border: 1px solid rgba(128,128,128,0.25);
            border-radius: 8px;
            padding: 12px;
        }

        .agro-guide-example table {
            border-collapse: collapse;
            width: 100%;
        }

        .agro-guide-example th,
        .agro-guide-example td {
            padding: 8px;
            border: 1px solid rgba(128,128,128,0.25);
            text-align: left;
        }

        .agro-guide-note {
            padding: 12px;
            border-radius: 8px;
            background: rgba(60,140,90,0.10);
        }

        @media(max-width:750px) {
            .agro-guide-layout {
                grid-template-columns: 1fr;
            }

            .agro-guide-list {
                max-height: 220px;
                border-right: none;
                border-bottom: 1px solid rgba(128,128,128,0.25);
            }

            .agro-guide-window {
                height: 95vh;
            }
        }
    `;

    document.head.appendChild(guideStyle);

    const guideSearch = document.getElementById("agroGuideSearch");
    const guideResults = document.getElementById("agroGuideResults");
    const guideDetails = document.getElementById("agroGuideDetails");
    const guideCoverage = document.getElementById("agroGuideCoverage");

    guideCoverage.textContent = scripts.length + " / " + scripts.length;

    function guideCategoryName(script) {
        return categoryLabels[script.category] || script.category || "Analysis";
    }

    function guideVariableAdvice(script) {

        const title = script.title.toLowerCase();
        const category = script.category.toLowerCase();

        if (/import|export/.test(title)) {
            return {
                variables: [
                    "File path or filename",
                    "Dataset or object name, when applicable"
                ],
                format: "A valid CSV or Excel file.",
                preparation: "Check that the file exists and that its columns and data are readable."
            };
        }

        if (/descriptive|frequency|median|mode|variance|standard deviation|quartile|minimum|maximum|five.number|coefficient of variation|grouped mean|cross tabulation|microbial count/.test(title)) {
            return {
                variables: [
                    "Variable to summarize",
                    "Optional grouping variable",
                    "Numeric or categorical variable depending on the summary"
                ],
                format: "Each row should represent an observation. Variables should be stored in separate columns.",
                preparation: "Check data types, missing values, inconsistent categories, and invalid values."
            };
        }

        if (/correlation|pearson|spearman|kendall/.test(title)) {
            return {
                variables: [
                    "Two variables to examine for association",
                    "Numeric variables for Pearson correlation",
                    "Rankable or ordinal variables may be used for Spearman or Kendall"
                ],
                format: "Each row should represent one paired observation. Both variables should be present in the same row.",
                preparation: "Check missing values, outliers, and the relationship between the variables."
            };
        }

        if (/regression|vif|variance inflation|cook|residual|breusch|durbin|scale.location/.test(title)) {
            return {
                variables: [
                    "Response or dependent variable",
                    "One or more predictor or independent variables",
                    "Optional categorical predictors"
                ],
                format: "One row per observation, with the response and predictors in separate columns.",
                preparation: "Check variable types, missing values, outliers, model specification, and diagnostic requirements."
            };
        }

        if (/anova|ancova|t.test|t test|mann.whitney|wilcoxon|kruskal|friedman|sign test|dunnett|tukey|games.howell|dunn|post hoc|posthoc/.test(title)) {
            return {
                variables: [
                    "Response or outcome variable",
                    "Treatment, group, or factor variable",
                    "Additional factors or covariates when required"
                ],
                format: "Generally one row per experimental unit or observation. Keep outcome and treatment/group columns separate.",
                preparation: "Identify the experimental unit, groups, treatment structure, missing values, and assumptions relevant to the selected test."
            };
        }

        if (/chi.square|fisher|mcnemar|cochran|categorical|goodness.of.fit/.test(title)) {
            return {
                variables: [
                    "Categorical variable(s)",
                    "Observed categories or group membership",
                    "Counts or individual observations, depending on the procedure"
                ],
                format: "Use individual observations in rows or a contingency table with category counts, as supported by the analysis.",
                preparation: "Check category labels, expected frequencies, independence, and the test's specific requirements."
            };
        }

        if (/germination|disease severity|audpc|dose.response|phenolog|crop growth|crop yield|plant growth|treatment mean|environmental trend|postharvest|growth trend/.test(title)) {
            return {
                variables: [
                    "Response or plant measurement",
                    "Treatment, variety, genotype, or group",
                    "Time, day, week, or measurement period when applicable",
                    "Replicate or experimental unit when applicable"
                ],
                format: "Usually one row per replicate and measurement occasion. Use separate columns for treatment, time, replicate, and response.",
                preparation: "Check measurement units, treatment names, time points, replication, and whether observations are repeated measurements."
            };
        }

        if (/heatmap|pca|biplot|dendrogram|cluster|multivariate|scatterplot matrix/.test(title)) {
            return {
                variables: [
                    "Multiple numeric variables",
                    "Sample, observation, or identifier column",
                    "Optional group or treatment variable"
                ],
                format: "Typically rows represent samples and columns represent numeric variables. Keep identifiers and grouping variables separate from measurements.",
                preparation: "Check numeric columns, missing values, scaling requirements, and whether variables are measured on comparable scales."
            };
        }

        if (/volcano|log2 fold change|ma plot|go enrichment|chord|venn|protein|rbp|pfam|domain|western blot|densitometry|methylation|omics/.test(title) || category.includes("proteomics") || category.includes("omics")) {
            return {
                variables: [
                    "Molecular, gene, protein, or feature identifier",
                    "Statistical measurement such as log2 fold change",
                    "P-value or adjusted p-value when required",
                    "Additional annotation, group, or enrichment columns depending on the tool"
                ],
                format: "Use one row per gene, protein, feature, or enrichment term. Each required measurement should be in its own column.",
                preparation: "Check identifier consistency, duplicated identifiers, numeric measurements, statistical columns, and annotation compatibility."
            };
        }

        if (/histogram|bar graph|bar plot|line graph|line plot|scatter|boxplot|box plot|violin|density|area graph|qq plot|q.q|ridgeline|ecdf/.test(title)) {
            return {
                variables: [
                    "Variable to plot",
                    "Optional group or category variable",
                    "Optional second numeric variable for scatter plots"
                ],
                format: "Each row should represent an observation, with plotted variables stored in columns.",
                preparation: "Check variable types, missing values, units, grouping labels, and appropriate axis choices."
            };
        }

        if (/map|geographic|spatial/.test(title)) {
            return {
                variables: [
                    "Geographic identifier or spatial data",
                    "Measurement or value to map when applicable",
                    "Optional group, category, or sample count"
                ],
                format: "Spatial files or geographic identifiers should match the geographic boundaries used in the mapping workflow.",
                preparation: "Check geographic names, coordinate systems, boundary compatibility, and missing geographic matches."
            };
        }

        if (/control chart|pareto|quality control|quality trend/.test(title)) {
            return {
                variables: [
                    "Measured quality or process variable",
                    "Observation sequence, batch, or time",
                    "Optional subgroup or category"
                ],
                format: "Rows should represent sequential measurements or observations. Subgroup structure may be required for some charts.",
                preparation: "Check measurement order, subgroup sizes, measurement consistency, and process context."
            };
        }

        return {
            variables: [
                "Variables described in the analysis title and purpose",
                "Additional grouping, identifier, or measurement columns as required"
            ],
            format: "Keep one observation per row and each variable in a separate column unless the analysis specifically requires a matrix or summarized table.",
            preparation: "Check data types, column names, missing values, and whether the dataset matches the intended analysis."
        };
    }

    function guidePurpose(script) {
        return script.description || "This tool performs the analysis or visualization described by its name.";
    }

    function guideSampleAdvice(script) {

        const title = script.title.toLowerCase();

        if (/correlation/.test(title)) {
            return `
                <table>
                    <tr><th>Sample</th><th>Variable X</th><th>Variable Y</th></tr>
                    <tr><td>1</td><td>10</td><td>15</td></tr>
                    <tr><td>2</td><td>12</td><td>18</td></tr>
                    <tr><td>3</td><td>14</td><td>20</td></tr>
                </table>
            `;
        }

        if (/anova|t.test|t test|kruskal|mann.whitney|wilcoxon|friedman/.test(title)) {
            return `
                <table>
                    <tr><th>Replicate</th><th>Treatment</th><th>Response</th></tr>
                    <tr><td>1</td><td>Control</td><td>12.4</td></tr>
                    <tr><td>2</td><td>Control</td><td>13.1</td></tr>
                    <tr><td>3</td><td>Treatment</td><td>16.2</td></tr>
                </table>
            `;
        }

        if (/regression/.test(title)) {
            return `
                <table>
                    <tr><th>Response</th><th>Predictor 1</th><th>Predictor 2</th></tr>
                    <tr><td>15</td><td>5</td><td>20</td></tr>
                    <tr><td>18</td><td>7</td><td>25</td></tr>
                    <tr><td>22</td><td>9</td><td>30</td></tr>
                </table>
            `;
        }

        if (/heatmap|pca|biplot|cluster|multivariate/.test(title)) {
            return `
                <table>
                    <tr><th>Sample</th><th>Variable A</th><th>Variable B</th><th>Variable C</th></tr>
                    <tr><td>S1</td><td>10</td><td>15</td><td>8</td></tr>
                    <tr><td>S2</td><td>12</td><td>18</td><td>11</td></tr>
                    <tr><td>S3</td><td>14</td><td>20</td><td>9</td></tr>
                </table>
            `;
        }

        return `
            <table>
                <tr><th>Sample</th><th>Group</th><th>Measurement</th></tr>
                <tr><td>1</td><td>A</td><td>12.4</td></tr>
                <tr><td>2</td><td>A</td><td>13.1</td></tr>
                <tr><td>3</td><td>B</td><td>16.2</td></tr>
            </table>
        `;
    }

    function renderGuideList(term = "") {

        guideResults.innerHTML = "";

        const normalizedTerm = term.toLowerCase().trim();

        const matchedScripts = scripts.filter(script =>
            [script.title, script.description, guideCategoryName(script)]
                .join(" ")
                .toLowerCase()
                .includes(normalizedTerm)
        );

        guideCoverage.textContent =
            matchedScripts.length + " / " + scripts.length;

        if (!matchedScripts.length) {
            guideResults.innerHTML =
                "<p>No matching analyses found.</p>";
            return;
        }

        matchedScripts.forEach(script => {

            const item = document.createElement("button");

            item.className = "agro-guide-item";
            item.type = "button";

            item.innerHTML = `
                <strong>${escapeHTML(script.title)}</strong>
                <small>${escapeHTML(guideCategoryName(script))}</small>
            `;

            item.addEventListener("click", () => {

                document.querySelectorAll(".agro-guide-item")
                    .forEach(button => button.classList.remove("selected"));

                item.classList.add("selected");

                renderGuideDetails(script);
            });

            guideResults.appendChild(item);
        });
    }

    function renderGuideDetails(script) {

        const advice = guideVariableAdvice(script);

        guideDetails.innerHTML = `
            <h3>${escapeHTML(script.title)}</h3>

            <div class="agro-guide-section">
                <h4>Category</h4>
                <p>${escapeHTML(guideCategoryName(script))}</p>
            </div>

            <div class="agro-guide-section">
                <h4>Purpose</h4>
                <p>${escapeHTML(guidePurpose(script))}</p>
            </div>

            <div class="agro-guide-section">
                <h4>Required Variables</h4>
                <ul>
                    ${advice.variables.map(variable =>
                        `<li>${escapeHTML(variable)}</li>`
                    ).join("")}
                </ul>
            </div>

            <div class="agro-guide-section">
                <h4>Recommended Data Structure</h4>
                <p>${escapeHTML(advice.format)}</p>
                <div class="agro-guide-example">
                    ${guideSampleAdvice(script)}
                </div>
            </div>

            <div class="agro-guide-section">
                <h4>Data Preparation</h4>
                <p>${escapeHTML(advice.preparation)}</p>
            </div>

            <div class="agro-guide-section">
                <h4>Before Running the Analysis</h4>
                <ul>
                    <li>Check column names and variable types.</li>
                    <li>Check for missing or duplicated records where applicable.</li>
                    <li>Ensure observations and experimental units are correctly identified.</li>
                    <li>Confirm the dataset matches the research question.</li>
                </ul>
            </div>

            <div class="agro-guide-note">
                <strong>Important:</strong>
                These are general preparation recommendations.
                The exact requirements may depend on the analysis,
                research design, and the actual implementation of the AgroCode script.
            </div>
        `;
    }

    function openGuide() {

        guideModal.style.display = "block";

        guideSearch.value = "";

        renderGuideList();

        guideDetails.innerHTML = `
            <h3>Select an analysis</h3>
            <p>
                Select any registered AgroCode analysis or visualization
                to see its requirements.
            </p>
        `;
    }

    function closeGuide() {
        guideModal.style.display = "none";
    }

    guideButton.addEventListener("click", openGuide);

    document.getElementById("agroGuideClose")
        .addEventListener("click", closeGuide);

    guideModal.addEventListener("click", event => {
        if (event.target.classList.contains("agro-guide-overlay")) {
            closeGuide();
        }
    });

    guideSearch.addEventListener("input", () => {
        renderGuideList(guideSearch.value);
    });

    document.addEventListener("keydown", event => {
        if (event.key === "Escape" && guideModal.style.display === "block") {
            closeGuide();
        }
    });

    console.log(
        "AgroCode Guide initialized. Registered entries:",
        scripts.length
    );

})();


function setupCategoryListeners() {
    document.addEventListener("click", event => {
        const button = event.target.closest(
            ".category[data-category]"
        );

        if (!button) return;

        const category = button.dataset.category;

        if (
            category === "visualization-parent" ||
            category === "all"
        ) {
            if (category === "all") {
                setCategory("all");
            }

            return;
        }

        setCategory(category);
    });
}

/* =========================================================
   17. DISPLAY SCRIPT LIST
   ========================================================= */

/* =========================================================
   SYNTHETIC DATA OPTIONS FOR FIGURE-GENERATING SCRIPTS
   Synthetic examples are demonstrations, never research results.
   ========================================================= */
function hasSyntheticFigureOption(script) {
    // Data Import is excluded because its purpose is to read an existing file.
    // Every other analysis/visualization script can offer a tailored demo dataset.
    return Boolean(script && script.category && script.category !== "import");
}


/* Repository-wide method-matched synthetic demonstrations.
   This layer overrides generic fallbacks for methods requiring specific data shapes. */
function buildSyntheticRepositoryCode(script) {
  const id = Number(script.id), title = String(script.title || ""), t = title.toLowerCase();
  const h = `# SYNTHETIC DEMONSTRATION ONLY — NOT REAL RESEARCH DATA\nset.seed(314)\n\n`;
  if (id===10) return h+`demo_data <- data.frame(Height=rnorm(60,25,4))\ndemo_data$Yield <- 1.7*demo_data$Height+rnorm(60,0,6)\ncor.test(demo_data$Height,demo_data$Yield)\n`;
  if (id===11) return h+`demo_data <- data.frame(Treatment=factor(rep(c("Control","A","B"),each=20)),Yield=c(rnorm(20,20,3),rnorm(20,24,3),rnorm(20,27,3)))\nfit <- aov(Yield~Treatment,data=demo_data)\nsummary(fit)\nTukeyHSD(fit)\n`;
  if (id===12) return h+`demo_data <- data.frame(Group=factor(rep(c("Control","A","B"),each=20)),Value=c(rnorm(20,20,3),rnorm(20,24,4),rnorm(20,27,5)))\nkruskal.test(Value~Group,data=demo_data)\n`;
  if (id===13) return h+`demo_data <- data.frame(Group=factor(rep(c("Control","Treatment"),each=30)),Value=c(rnorm(30,20,3),rnorm(30,23,3)))\nt.test(Value~Group,data=demo_data)\n`;
  if (id >= 58 && id <= 85) {
    let body = `demo_data <- data.frame(\n  Block = factor(rep(1:10, each=3)),\n  Treatment = factor(rep(c("Control", "A", "B"), 10)),\n  Response = rnorm(30, 20, 4),\n  Baseline = rnorm(30, 15, 3),\n  Time = factor(rep(c("Before", "After"), 15))\n)\n`;
    if (id===58) body += `paired_data <- data.frame(Subject=1:30, Before=rnorm(30,20,4), After=rnorm(30,22,4))\nt.test(paired_data$After, paired_data$Before, paired=TRUE)\n`;
    else if ([59,60].includes(id)) body += `fit <- aov(Response ~ Treatment * Block, data=demo_data)\nsummary(fit)\n`;
    else if (id===61) body += `rm_data <- data.frame(Subject=factor(rep(1:20, each=3)), Time=factor(rep(c("T0","T1","T2"),20)), Response=rnorm(60,20,4)+rep(c(0,2,4),20))\nfit <- aov(Response ~ Time + Error(Subject/Time), data=rm_data)\nsummary(fit)\n`;
    else if (id===62) body += `fit <- lm(Response ~ Treatment + Baseline, data=demo_data)\nsummary(fit)\n`;
    else if (id===63) body += `wilcox.test(Response ~ Treatment, data=subset(demo_data, Treatment %in% c("Control","A")))\n`;
    else if (id===64) body += `paired_data <- data.frame(Before=rnorm(30,20,4), After=rnorm(30,22,4))\nwilcox.test(paired_data$After, paired_data$Before, paired=TRUE)\n`;
    else if (id===65) body += `friedman_data <- data.frame(Subject=factor(rep(1:12, each=3)), Treatment=factor(rep(c("A","B","C"),12)), Response=rnorm(36,20,4))\n friedman.test(Response ~ Treatment | Subject, data=friedman_data)\n`;
    else if (id===66) body += `x <- sample(c(-1,1), 30, replace=TRUE)\nbinom.test(sum(x>0), length(x), p=.5)\n`;
    else if (id===67) body += `tab <- table(sample(c("Control","Treatment"),100,TRUE), sample(c("Positive","Negative"),100,TRUE))\nchisq.test(tab)\n`;
    else if (id===68) body += `observed <- c(A=35,B=30,C=35)\nchisq.test(observed, p=c(1/3,1/3,1/3))\n`;
    else if (id===69) body += `tab <- matrix(c(8,12,5,15), nrow=2)\nfisher.test(tab)\n`;
    else if (id===70) body += `paired_binary <- data.frame(Before=sample(c(0,1),40,TRUE), After=sample(c(0,1),40,TRUE))\ntab <- table(paired_binary$Before, paired_binary$After)\nprint(tab)\nmcnemar.test(tab)\n`;
    else if (id===71) body += `q_data <- matrix(sample(c(0,1),60,TRUE), nrow=20, dimnames=list(NULL,c("A","B","C")))\nprint(q_data)\nif (!requireNamespace("DescTools",quietly=TRUE)) install.packages("DescTools")\nDescTools::CochranQTest(q_data)\n`;
    else if ([72,73,74].includes(id)) body += `demo_data$X <- rnorm(30,20,4)\ndemo_data$Y <- 1.3*demo_data$X + rnorm(30,0,5)\n${id===72?'cor.test(demo_data$X,demo_data$Y,method="pearson")':id===73?'cor.test(demo_data$X,demo_data$Y,method="spearman")':'cor.test(demo_data$X,demo_data$Y,method="kendall")'}\n`;
    else if (id===75) body += `shapiro.test(demo_data$Response)\n`;
    else if ([76,77,78].includes(id)) body += `if (!requireNamespace("car",quietly=TRUE)) install.packages("car")\n${id===76?'car::leveneTest(Response ~ Treatment, data=demo_data)':id===77?'bartlett.test(Response ~ Treatment, data=demo_data)':'fligner.test(Response ~ Treatment, data=demo_data)'}\n`;
    else if (id===79) body += `if (!requireNamespace("lmtest",quietly=TRUE)) install.packages("lmtest")\nfit <- lm(Response ~ as.numeric(Block), data=demo_data)\nlmtest::dwtest(fit)\n`;
    else if (id===80) body += `if (!requireNamespace("lmtest",quietly=TRUE)) install.packages("lmtest")\nfit <- lm(Response ~ Baseline + Treatment, data=demo_data)\nlmtest::bptest(fit)\n`;
    else if (id===81) body += `demo_data$X1 <- rnorm(30)\ndemo_data$X2 <- demo_data$X1*.8+rnorm(30,0,.3)\nfit <- lm(Response ~ X1+X2, data=demo_data)\nif (!requireNamespace("car",quietly=TRUE)) install.packages("car")\ncar::vif(fit)\n`;
    else if (id===82) body += `fit <- aov(Response ~ Treatment, data=demo_data)\nTukeyHSD(fit)\n`;
    else if (id===83) body += `fit <- aov(Response ~ Treatment, data=demo_data)\nif (!requireNamespace("multcomp",quietly=TRUE)) install.packages("multcomp")\nmultcomp::glht(fit, linfct=multcomp::mcp(Treatment="Dunnett"))\n`;
    else if (id===84) body += `if (!requireNamespace("PMCMRplus",quietly=TRUE)) install.packages("PMCMRplus")\nPMCMRplus::gamesHowellTest(Response ~ Treatment, data=demo_data)\n`;
    else if (id===85) body += `if (!requireNamespace("FSA",quietly=TRUE)) install.packages("FSA")\nkruskal.test(Response ~ Treatment, data=demo_data)\nFSA::dunnTest(Response ~ Treatment, data=demo_data, method="holm")\n`;
    return h+body;
  }
  if (id===56) return h+`demo_data <- expand.grid(Plant=factor(paste0("P",1:12)), Week=1:8)\ndemo_data$Height_cm <- 10 + demo_data$Week*1.8 + rnorm(nrow(demo_data),0,2)\ndemo_data$Leaf_Count <- round(4 + demo_data$Week*.9 + rnorm(nrow(demo_data),0,1))\nsummary(demo_data)\n`;
  if (id===57) return h+`demo_data <- data.frame(Sample=paste0("S",1:30), Treatment=rep(c("Control","Treatment"),15), CFU_per_g=round(rlnorm(30,log(1e5),.5)))\nsummary(demo_data$CFU_per_g)\naggregate(CFU_per_g~Treatment,demo_data,mean)\n`;
  if (id===29 || id===30 || id===31 || id===32) return h+`demo_data <- data.frame(x=rnorm(100,10,3))\ndemo_data$y <- 2 + 1.5*demo_data$x + rnorm(100,0,4)\nfit <- lm(y~x,data=demo_data)\n${id===29?'par(mfrow=c(2,2)); plot(fit); par(mfrow=c(1,1))':id===30?'plot(fitted(fit),residuals(fit)); abline(h=0,lty=2)':'plot(fit)'}\n`;
  return null;
}

function buildSyntheticAnalysisCode(script) {
    const title = String(script.title || "");
    const t = title.toLowerCase();
    const category = String(script.category || "");
    const titleLiteral = JSON.stringify(title + " — Synthetic Demonstration");
    const header = `# SYNTHETIC DEMONSTRATION DATA ONLY
# Simulated observations for learning and testing.
# These are NOT real research measurements or findings.
set.seed(314)

`;

    if (category === "cleaning") return header + `# Create a dataset with common data-quality issues
demo_data <- data.frame(
  Sample_ID = c(paste0("S", 1:10), "S10"),
  Treatment = c("Control", "Control", "Treated", "Treated", "Control",
                "Treated", "Control", "Treated", "Control", "Treated", "Treated"),
  Measurement = c(12.4, NA, 15.1, 14.8, 11.9, 16.2, NA, 15.7, 12.8, 14.9, 14.9),
  stringsAsFactors = FALSE
)

# Inspect missing values and duplicates
colSums(is.na(demo_data))
sum(duplicated(demo_data))

# Example cleaning steps
clean_data <- demo_data |>
  unique() |>
  na.omit()

str(clean_data)
head(clean_data)
`;

    if (category === "descriptive") {
        const demoBase = `# Synthetic agricultural observations for demonstration
 demo_data <- data.frame(
   Treatment = rep(c("Control", "Treatment A", "Treatment B"), each = 30),
   Outcome = rep(c("Negative", "Positive"), 45),
   Measurement = c(rnorm(30, 10, 2), rnorm(30, 13, 2.2), rnorm(30, 15, 2.5))
 )

`;
        if (/median and mode/.test(t)) return header + demoBase + `x <- demo_data$Measurement
cat("Median:", median(x), "\n")
mode_values <- names(which(table(round(x, 1)) == max(table(round(x, 1)))))
cat("Mode value(s) of rounded measurements:", paste(mode_values, collapse = ", "), "\n")
`;
        if (/variance and standard deviation/.test(t)) return header + demoBase + `x <- demo_data$Measurement
cat("Variance:", var(x), "\n")
cat("Standard deviation:", sd(x), "\n")
`;
        if (/quartiles and interquartile/.test(t)) return header + demoBase + `x <- demo_data$Measurement
print(quantile(x, probs = c(.25, .50, .75)))
cat("IQR:", IQR(x), "\n")
`;
        if (/minimum and maximum/.test(t)) return header + demoBase + `x <- demo_data$Measurement
cat("Minimum:", min(x), "\n")
cat("Maximum:", max(x), "\n")
cat("Range:", diff(range(x)), "\n")
`;
        if (/coefficient of variation/.test(t)) return header + demoBase + `x <- demo_data$Measurement
cv <- sd(x) / abs(mean(x)) * 100
cat("Coefficient of Variation:", round(cv, 2), "%\n")
`;
        if (/cross tabulation/.test(t)) return header + demoBase + `cross_tab <- table(demo_data$Treatment, demo_data$Outcome)
print(cross_tab)
cat("Row percentages:\n")
print(round(prop.table(cross_tab, margin = 1) * 100, 2))
`;
        if (/grouped descriptive summary/.test(t)) return header + demoBase + `group_summary <- aggregate(Measurement ~ Treatment, data = demo_data,
  FUN = function(x) c(Mean = mean(x), Median = median(x), SD = sd(x), Min = min(x), Max = max(x)))
summary_table <- data.frame(Treatment = group_summary$Treatment, do.call(rbind, group_summary$Measurement))
print(summary_table)
`;
        if (/five-number summary/.test(t)) return header + demoBase + `five_number <- fivenum(demo_data$Measurement)
names(five_number) <- c("Minimum", "Q1", "Median", "Q3", "Maximum")
print(five_number)
`;
        return header + `# Simulated agricultural/research observations
demo_data <- data.frame(
  Group = rep(c("Control", "Treatment A", "Treatment B"), each = 30),
  Measurement = c(rnorm(30, 10, 2), rnorm(30, 13, 2.2), rnorm(30, 15, 2.5))
)

# Numerical summaries
summary(demo_data$Measurement)
aggregate(Measurement ~ Group, data = demo_data,
          FUN = function(x) c(Mean = mean(x), SD = sd(x),
                              Median = median(x), Min = min(x), Max = max(x)))

# Frequency table
table(demo_data$Group)

# Optional visualization
if (requireNamespace("ggplot2", quietly = TRUE)) {
  ggplot2::ggplot(demo_data, ggplot2::aes(Group, Measurement, fill = Group)) +
    ggplot2::geom_boxplot() +
    ggplot2::labs(title = ${titleLiteral}, subtitle = "Synthetic data only") +
    ggplot2::theme_minimal()
}
`;
    }

    if (category === "testing") {
        if (/chi.?square|contingency|categorical/.test(t)) return header + `demo_data <- data.frame(
  Treatment = rep(c("Control", "Treatment"), each = 50),
  Outcome = c(sample(c("Positive", "Negative"), 50, replace = TRUE, prob = c(.25, .75)),
              sample(c("Positive", "Negative"), 50, replace = TRUE, prob = c(.55, .45)))
)
tab <- table(demo_data$Treatment, demo_data$Outcome)
print(tab)
chisq.test(tab)
`;
        if (/correlation|pearson|spearman/.test(t)) return header + `demo_data <- data.frame(
  Plant_Height = rnorm(60, 25, 4)
)
demo_data$Yield <- 2.2 * demo_data$Plant_Height + rnorm(60, 0, 5)
cor.test(demo_data$Plant_Height, demo_data$Yield, method = "pearson")
`;
        if (/anova|analysis of variance/.test(t)) return header + `demo_data <- data.frame(
  Treatment = factor(rep(c("Control", "Treatment A", "Treatment B"), each = 20)),
  Yield = c(rnorm(20, 20, 3), rnorm(20, 24, 3), rnorm(20, 27, 3))
)
fit <- aov(Yield ~ Treatment, data = demo_data)
summary(fit)
TukeyHSD(fit)
`;
        if (/normal|shapiro/.test(t)) return header + `demo_data <- data.frame(Value = rnorm(80, mean = 25, sd = 4))
shapiro.test(demo_data$Value)
qqnorm(demo_data$Value)
qqline(demo_data$Value, col = "red")
`;
        return header + `demo_data <- data.frame(
  Group = rep(c("Control", "Treatment"), each = 30),
  Response = c(rnorm(30, 10, 2), rnorm(30, 12, 2.2))
)
# Check group distributions
by(demo_data$Response, demo_data$Group, summary)
# Two-group comparison
t.test(Response ~ Group, data = demo_data)
`;
    }

    if (category === "agriculture" || category === "viz_agriculture") return header + `demo_data <- expand.grid(
  Treatment = c("Control", "Fertilizer A", "Fertilizer B"),
  Replicate = 1:8
)
demo_data$Plant_Height_cm <- with(demo_data,
  rnorm(nrow(demo_data),
        mean = ifelse(Treatment == "Control", 20,
               ifelse(Treatment == "Fertilizer A", 25, 28)),
        sd = 2.5)
)
demo_data$Yield_g <- 1.8 * demo_data$Plant_Height_cm + rnorm(nrow(demo_data), 0, 4)

# Example treatment analysis
fit <- aov(Yield_g ~ Treatment, data = demo_data)
summary(fit)
TukeyHSD(fit)

# Group summaries
aggregate(Yield_g ~ Treatment, data = demo_data, mean)
`;

    if (category === "proteomics") {
        if (script.id === 92 || /rbp identification with limma/.test(t)) return `# SYNTHETIC DEMONSTRATION DATA ONLY
# Simulated protein intensities for a CL vs NoCL limma workflow.
# Not real experimental measurements.
set.seed(314)
if (!requireNamespace("limma", quietly = TRUE)) {
  install.packages("BiocManager")
  BiocManager::install("limma")
}
library(limma)

n_proteins <- 120
protein_data <- data.frame(
  Protein = paste0("Protein_", seq_len(n_proteins)),
  NoCL_1 = 2^rnorm(n_proteins, 18, 1),
  NoCL_2 = 2^rnorm(n_proteins, 18, 1),
  NoCL_3 = 2^rnorm(n_proteins, 18, 1),
  CL_1 = 2^rnorm(n_proteins, 18.4, 1),
  CL_2 = 2^rnorm(n_proteins, 18.4, 1),
  CL_3 = 2^rnorm(n_proteins, 18.4, 1)
)
# Add a subset with stronger simulated CL enrichment
protein_data[1:15, c("CL_1", "CL_2", "CL_3")] <-
  protein_data[1:15, c("CL_1", "CL_2", "CL_3")] * 2

write.csv(protein_data, "synthetic_protein_intensities.csv", row.names = FALSE)

sample_cols <- c("NoCL_1", "NoCL_2", "NoCL_3", "CL_1", "CL_2", "CL_3")
group <- factor(c("NoCL", "NoCL", "NoCL", "CL", "CL", "CL"),
                levels = c("NoCL", "CL"))
intensity <- as.matrix(log2(protein_data[, sample_cols] + 1))
rownames(intensity) <- protein_data$Protein
design <- model.matrix(~ 0 + group)
colnames(design) <- levels(group)
fit <- lmFit(intensity, design)
contrast <- makeContrasts(CL - NoCL, levels = design)
fit2 <- eBayes(contrasts.fit(fit, contrast))
results <- topTable(fit2, number = Inf, adjust.method = "BH")
results$Protein <- rownames(results)
write.csv(results, "synthetic_limma_results.csv", row.names = FALSE)
head(results)
`;
        if (script.id === 93 || /fold change and presence/.test(t)) return `# SYNTHETIC DEMONSTRATION DATA ONLY
# Simulated protein intensity data for fold-change and detection screening.
# Not real experimental measurements.
set.seed(314)
n <- 100
protein_data <- data.frame(
  Protein = paste0("Protein_", seq_len(n)),
  NoCL_1 = rgamma(n, 20, 1), NoCL_2 = rgamma(n, 20, 1),
  CL_1 = rgamma(n, 22, 1), CL_2 = rgamma(n, 22, 1)
)
# Introduce group-specific non-detection patterns
protein_data[1:10, c("NoCL_1", "NoCL_2")] <- 0
protein_data[11:20, c("CL_1", "CL_2")] <- 0

control_mat <- protein_data[, c("NoCL_1", "NoCL_2")]
treatment_mat <- protein_data[, c("CL_1", "CL_2")]
screen <- data.frame(
  Protein = protein_data$Protein,
  Mean_NoCL = rowMeans(control_mat, na.rm = TRUE),
  Mean_CL = rowMeans(treatment_mat, na.rm = TRUE)
)
screen$log2FC <- log2((screen$Mean_CL + 1) / (screen$Mean_NoCL + 1))
screen$Detected_NoCL <- screen$Mean_NoCL > 0
screen$Detected_CL <- screen$Mean_CL > 0
screen$Detection_pattern <- ifelse(
  screen$Detected_CL & !screen$Detected_NoCL, "CL only",
  ifelse(screen$Detected_NoCL & !screen$Detected_CL, "NoCL only",
         "Detected in both/neither")
)
write.csv(screen, "synthetic_fold_change_presence_absence.csv", row.names = FALSE)
head(screen)
`;
        return header + `# Synthetic protein-level measurements
demo_data <- data.frame(
  Protein = paste0("Protein_", 1:60),
  Control = rgamma(60, 20, 1),
  Treatment = rgamma(60, 23, 1)
)
demo_data$log2FC <- log2((demo_data$Treatment + 1) / (demo_data$Control + 1))
head(demo_data)
`;
    }

    // General fallback for remaining non-import scripts.
    return header + `demo_data <- data.frame(
  Sample_ID = paste0("Sample_", 1:60),
  Group = rep(c("Control", "Treatment"), each = 30),
  Measurement = c(rnorm(30, 10, 2), rnorm(30, 12, 2.2)),
  Secondary_Measurement = rnorm(60, 5, 1)
)

# Basic inspection and an example analysis
str(demo_data)
summary(demo_data)
aggregate(Measurement ~ Group, data = demo_data, mean)

if (requireNamespace("ggplot2", quietly = TRUE)) {
  ggplot2::ggplot(demo_data, ggplot2::aes(Group, Measurement, fill = Group)) +
    ggplot2::geom_boxplot() +
    ggplot2::labs(title = ${titleLiteral}, subtitle = "Synthetic demonstration only") +
    ggplot2::theme_minimal()
}
`;
}


function buildSyntheticFigureCode(script) {
    const title = String(script.title || "Visualization");
    const t = title.toLowerCase();
    const category = String(script.category || "");
    const header = `# SYNTHETIC DEMONSTRATION DATA ONLY

    
# Fixed, explicitly listed values for practicing the selected visualization.
# They are NOT real research measurements or findings.

if (!requireNamespace("ggplot2", quietly = TRUE)) {
  install.packages("ggplot2")
}
library(ggplot2)

`;

    // Dedicated fixed-data branches added during repository-wide repair.
    // These are intentionally title-specific and return their own plot types.
    if (/empirical cumulative distribution/.test(t)) return header + `demo_data <- data.frame(Value=c(8,9,9,10,11,12,12,13,14,15,16,17,18,19,20,21,22,23,24,25))
 ggplot(demo_data,aes(Value))+stat_ecdf(geom="step",linewidth=1)+labs(title=${JSON.stringify(title+' — Synthetic Demonstration')},x="Value",y="Cumulative probability")+theme_minimal()
`;
    if (/ridgeline/.test(t)) return header + `if(!requireNamespace("ggridges",quietly=TRUE)) install.packages("ggridges")
demo_data <- data.frame(Group=factor(rep(c("Control","Treatment A","Treatment B"),each=12)),Value=c(10,11,12,13,14,15,16,17,18,19,20,21,13,14,15,16,17,18,19,20,21,22,23,24,15,16,17,18,19,20,21,22,23,24,25,26))
ggplot(demo_data,aes(Value,Group,fill=Group))+ggridges::geom_density_ridges(alpha=.7)+labs(title=${JSON.stringify(title+' — Synthetic Demonstration')},x="Value",y="Group")+theme_minimal()
`;
    if (/cook.?s distance/.test(t)) return header + `demo_data <- data.frame(x=c(1,2,3,4,5,6,7,8,9,10),y=c(2,4,5,7,8,9,11,12,13,30))
fit <- lm(y~x,data=demo_data)
plot(cooks.distance(fit),type="h",main=${JSON.stringify(title+' — Synthetic Demonstration')},ylab="Cook's distance",xlab="Observation")
`;
    if (/scale.?location/.test(t)) return header + `demo_data <- data.frame(x=c(1,2,3,4,5,6,7,8,9,10),y=c(2,3,5,6,8,9,10,12,13,15))
fit <- lm(y~x,data=demo_data)
plot(fitted(fit),sqrt(abs(scale(residuals(fit)))),main=${JSON.stringify(title+' — Synthetic Demonstration')},xlab="Fitted values",ylab="Sqrt standardized residuals")
`;
    if (/genotype by environment heatmap/.test(t)) return header + `demo_data <- expand.grid(Genotype=paste0("G",1:5),Environment=paste0("E",1:4))
demo_data$Yield <- c(42,45,48,51,44,47,50,53,46,49,52,55,40,43,46,49,48,51,54,57)
if(!requireNamespace("tidyr",quietly=TRUE)) install.packages("tidyr")
mat <- xtabs(Yield~Genotype+Environment,data=demo_data)
heatmap(mat,Rowv=NA,Colv=NA,scale="none",main=${JSON.stringify(title+' — Synthetic Demonstration')})
`;
    if (/individuals control chart/.test(t)) return header + `demo_data <- data.frame(Sample=1:20,Value=c(10,11,10,12,11,10,9,11,12,10,11,10,12,11,10,13,11,12,10,11))
center <- mean(demo_data$Value); sdv <- sd(demo_data$Value)
plot(demo_data$Sample,demo_data$Value,type="b",main=${JSON.stringify(title+' — Synthetic Demonstration')},xlab="Sample",ylab="Value")
abline(h=center); abline(h=center+c(-3,3)*sdv,lty=2,col="red")
`;
    if (/x.?bar and r control chart/.test(t)) return header + `demo_data <- data.frame(Subgroup=rep(1:10,each=5),Value=c(10,11,9,10,11,12,11,13,12,11,10,9,11,10,10,12,13,12,11,12,11,10,12,11,10,13,12,11,12,13,10,11,10,12,11,12,13,11,12,10,11,10,11,12,10,12,11,13,12,11))
sub <- aggregate(Value~Subgroup,demo_data,mean); ranges <- aggregate(Value~Subgroup,demo_data,function(x)diff(range(x)))
plot(sub$Subgroup,sub$Value,type="b",main=${JSON.stringify(title+' — Synthetic Demonstration')},ylab="Subgroup mean",xlab="Subgroup"); abline(h=mean(sub$Value),lty=2)
`;
    if (/pareto chart/.test(t)) return header + `demo_data <- data.frame(Defect=c("Label","Seal","Crack","Weight","Other"),Count=c(38,25,18,12,7))
demo_data <- demo_data[order(demo_data$Count,decreasing=TRUE),]; demo_data$CumPct <- cumsum(demo_data$Count)/sum(demo_data$Count)*100
barplot(demo_data$Count,names.arg=demo_data$Defect,main=${JSON.stringify(title+' — Synthetic Demonstration')},ylab="Count"); lines(seq_len(nrow(demo_data)),demo_data$CumPct,type="b",col="red")
`;
    if (/missing data visualization/.test(t)) return header + `demo_data <- data.frame(A=c(1,NA,3,4,NA,6),B=c(NA,2,3,NA,5,6),C=c(1,2,NA,4,5,NA))
if(!requireNamespace("naniar",quietly=TRUE)) install.packages("naniar")
naniar::vis_miss(demo_data)
`;
    if (/crop yield comparison/.test(t)) return header + `demo_data <- data.frame(Variety=factor(rep(c("V1","V2","V3","V4"),each=5)),Yield=c(32,34,33,35,31,38,39,37,40,38,42,41,43,44,42,35,36,34,37,36))
ggplot(demo_data,aes(Variety,Yield,fill=Variety))+geom_boxplot()+labs(title=${JSON.stringify(title+' — Synthetic Demonstration')},x="Variety",y="Yield")+theme_minimal()
`;
    if (/treatment mean with confidence interval/.test(t)) return header + `demo_data <- data.frame(Treatment=factor(rep(c("Control","A","B"),each=5)),Value=c(10,11,12,10,11,14,15,13,14,15,17,18,16,17,18))
summary_data <- aggregate(Value~Treatment,demo_data,function(x)c(mean=mean(x),se=sd(x)/sqrt(length(x))))
summary_data <- data.frame(Treatment=summary_data$Treatment,Mean=summary_data$Value[,1],SE=summary_data$Value[,2])
ggplot(summary_data,aes(Treatment,Mean))+geom_point(size=3)+geom_errorbar(aes(ymin=Mean-1.96*SE,ymax=Mean+1.96*SE),width=.15)+labs(title=${JSON.stringify(title+' — Synthetic Demonstration')},y="Mean ± 95% CI")+theme_minimal()
`;
    if (/germination percentage/.test(t)) return header + `demo_data <- data.frame(Day=1:7,Germinated=c(8,15,23,30,36,40,42),Total=50)
demo_data$Percent <- demo_data$Germinated/demo_data$Total*100
ggplot(demo_data,aes(Day,Percent))+geom_line()+geom_point()+labs(title=${JSON.stringify(title+' — Synthetic Demonstration')},y="Germination (%)")+theme_minimal()
`;
    if (/disease severity progression/.test(t)) return header + `demo_data <- data.frame(Day=rep(c(0,3,6,9,12),3),Treatment=rep(c("Control","A","B"),each=5),Severity=c(0,2,5,8,12,0,3,8,15,22,0,1,3,6,10))
ggplot(demo_data,aes(Day,Severity,color=Treatment))+geom_line()+geom_point()+labs(title=${JSON.stringify(title+' — Synthetic Demonstration')},y="Disease severity (%)")+theme_minimal()
`;
    if (/audpc/.test(t)) return header + `demo_data <- data.frame(Day=c(0,3,6,9,12),Severity=c(0,5,12,25,40))
audpc <- sum(diff(demo_data$Day)*(head(demo_data$Severity,-1)+tail(demo_data$Severity,-1))/2)
print(demo_data); cat("AUDPC:",audpc,"\n")
`;
    if (/dose.?response/.test(t)) return header + `demo_data <- data.frame(Dose=c(0,5,10,20,40,80),Response=c(5,12,22,40,65,82))
ggplot(demo_data,aes(Dose,Response))+geom_point()+geom_line()+labs(title=${JSON.stringify(title+' — Synthetic Demonstration')},x="Dose",y="Response")+theme_minimal()
`;
    if (/phenological growth stages/.test(t)) return header + `demo_data <- data.frame(Variety=c("V1","V2","V3","V1","V2","V3"),Stage=c("Flowering","Flowering","Flowering","Maturity","Maturity","Maturity"),Days=c(45,48,46,90,94,92))
ggplot(demo_data,aes(Variety,Days,fill=Stage))+geom_col(position="dodge")+labs(title=${JSON.stringify(title+' — Synthetic Demonstration')},y="Days after planting")+theme_minimal()
`;
    if (/environmental trend/.test(t)) return header + `demo_data <- data.frame(Date=as.Date("2026-01-01")+0:11,Temperature=c(24,25,26,25,27,28,29,28,27,26,25,24),Rainfall=c(2,0,4,8,3,1,0,5,7,2,1,3))
ggplot(demo_data,aes(Date,Temperature))+geom_line()+geom_point()+labs(title=${JSON.stringify(title+' — Synthetic Demonstration')},y="Temperature")+theme_minimal()
`;
    if (/faceted treatment growth/i.test(t)) {
  return header + `
# ============================================================
# SYNTHETIC DEMONSTRATION DATA ONLY
# Fixed, explicitly listed values for practicing the selected visualization.
# They are NOT real research measurements or findings.
# ============================================================

if (!requireNamespace("ggplot2", quietly = TRUE)) {
  install.packages("ggplot2")
}

library(ggplot2)

demo_data <- expand.grid(
  Week = 1:6,
  Treatment = c("Control", "A", "B"),
  Replicate = 1:3
)

demo_data$Growth <- c(
  12,13,11,14,15,14,16,17,16,
  18,19,18,20,21,20,22,23,22,
  24,25,24,26,27,26,28,29,28,
  30,31,30,32,33,32,34,35,34,
  36,37,36,38,39,38,40,41,40,
  42,43,42,44,45,44,46,47,46
)

# Validate the data dimensions
stopifnot(nrow(demo_data) == length(demo_data$Growth))

ggplot(demo_data, aes(x = Week, y = Growth, color = Treatment)) +
  geom_line(aes(group = Treatment), linewidth = 1) +
  geom_point(size = 2) +
  facet_wrap(~ Treatment) +
  labs(
    title = "Synthetic Treatment Growth Demonstration",
    x = "Week",
    y = "Growth",
    color = "Treatment"
  ) +
  theme_minimal()
`;
}

    // Dedicated branches for basic distribution and time-series visualizations.
    // These must precede the generic fallback to avoid returning a boxplot for every title.
    if (/^violin plot$/.test(t.trim())) return header + `demo_data <- data.frame(Treatment=factor(rep(c("Control","Treatment"),each=12)), Measurement=c(8,9,9,10,10,11,11,12,9,10,10,11,11,12,12,13,14,14,15,13,12,14,13,15))
ggplot(demo_data,aes(Treatment,Measurement,fill=Treatment))+geom_violin(trim=FALSE,alpha=0.7)+geom_boxplot(width=0.12,fill="white")+labs(title=${JSON.stringify(title+' — Synthetic Demonstration')},subtitle="Fixed example values",x="Treatment",y="Measurement")+theme_minimal()+theme(legend.position="none")
`;

    if (/^density plot$/.test(t.trim())) return header + `demo_data <- data.frame(Measurement=c(7,8,8,9,9,9,10,10,10,11,11,12,12,13,13,14,14,15,15,16,8,9,10,11,12,12,13,14,15,16))
ggplot(demo_data,aes(Measurement))+geom_density(fill="darkseagreen",color="darkgreen",alpha=0.55,linewidth=1)+labs(title=${JSON.stringify(title+' — Synthetic Demonstration')},subtitle="Fixed example values",x="Measurement",y="Density")+theme_minimal()
`;

    if (/^cluster dendrogram$/.test(t.trim())) return header + `demo_data <- data.frame(Height=c(18,19,20,21,22,29,30,31,32,33),Weight=c(42,44,45,46,47,60,62,63,65,66),Yield=c(24,25,26,27,28,40,42,43,44,46))
cluster <- hclust(dist(scale(demo_data)),method="ward.D2")
plot(cluster,main=${JSON.stringify(title+' — Synthetic Demonstration')},xlab="Observations",sub="",ylab="Distance")
`;

    if (/^scatterplot matrix$/.test(t.trim())) return header + `if(!requireNamespace("GGally",quietly=TRUE)) install.packages("GGally")
library(GGally)
demo_data <- data.frame(Height=c(18,19,20,21,22,23,24,25,26,27,28,29),Weight=c(42,44,45,46,47,49,51,53,55,57,60,62),Yield=c(24,25,26,27,28,30,31,34,35,37,39,42),Leaf_Count=c(5,6,7,8,8,9,10,11,12,12,13,14))
ggpairs(demo_data,title=${JSON.stringify(title+' — Synthetic Demonstration')})
`;

    if (/^interaction plot$/.test(t.trim())) return header + `demo_data <- data.frame(Fertilizer=factor(rep(c("Control","Low","High"),each=6)),Variety=factor(rep(c("A","B"),times=9)),Yield=c(20,21,19,22,20,21,24,25,23,26,24,25,28,29,27,30,28,29))
interaction.plot(demo_data$Fertilizer,demo_data$Variety,demo_data$Yield,fun=mean,type="b",xlab="Fertilizer",ylab="Yield",trace.label="Variety",main=${JSON.stringify(title+' — Synthetic Demonstration')})
`;

    if (/^area graph$/.test(t.trim())) return header + `demo_data <- data.frame(Week=1:12,Measurement=c(12,14,15,17,18,20,21,23,24,26,27,29))
ggplot(demo_data,aes(Week,Measurement))+geom_area(fill="darkseagreen",alpha=0.65)+geom_line(color="darkgreen",linewidth=1)+labs(title=${JSON.stringify(title+' — Synthetic Demonstration')},subtitle="Fixed example values",x="Week",y="Measurement")+theme_minimal()
`;

    if (/^gge biplot$/.test(t.trim())) return `# GGE BIPLOT — FIXED SYNTHETIC MULTI-ENVIRONMENT DATA
# Explicit genotype x environment observations; demonstration only.

if (!requireNamespace("metan", quietly = TRUE)) install.packages("metan")
library(metan)

gge_data <- data.frame(
  Genotype = rep(c("G1", "G2", "G3", "G4", "G5", "G6", "G7", "G8"), times = 5),
  Environment = rep(c("E1", "E2", "E3", "E4", "E5"), each = 8),
  Yield = c(
    48, 52, 45, 60, 43, 50, 55, 47,
    53, 49, 58, 62, 46, 51, 56, 48,
    40, 46, 44, 55, 42, 48, 50, 45,
    65, 59, 62, 68, 54, 57, 63, 60,
    47, 51, 49, 57, 44, 53, 56, 50
  )
)

gge_model <- metan::gge(gge_data, env = Environment, gen = Genotype, resp = Yield)
plot(gge_model)
`;

    if (/volcano/.test(t)) return header + `# Fixed example differential-expression data (no random generation)
demo_data <- data.frame(
  Feature = paste0("Gene_", sprintf("%02d", 1:40)),
  log2FoldChange = c(-3.8,-3.4,-3.1,-2.8,-2.5,-2.3,-2.1,-1.9,-1.7,-1.5,-1.3,-1.1,-0.9,-0.7,-0.5,-0.3,-0.1,0.1,0.3,0.5,0.7,0.9,1.1,1.3,1.5,1.7,1.9,2.1,2.3,2.5,2.7,2.9,3.1,3.3,3.5,3.7,0.2,-0.4,0.6,-0.8),
  padj = c(0.00002,0.00008,0.0003,0.001,0.002,0.004,0.006,0.009,0.012,0.018,0.025,0.035,0.08,0.12,0.2,0.35,0.55,0.6,0.45,0.3,0.15,0.08,0.04,0.02,0.008,0.003,0.001,0.0004,0.0001,0.00003,0.00001,0.0002,0.0007,0.002,0.005,0.01,0.7,0.8,0.65,0.9)
)
demo_data$Significance <- ifelse(demo_data$padj < 0.05 & abs(demo_data$log2FoldChange) >= 1,
                                 "Significant", "Not significant")

ggplot(demo_data, aes(log2FoldChange, -log10(padj), color = Significance)) +
  geom_point(alpha = 0.85, size = 2.2) +
  geom_vline(xintercept = c(-1, 1), linetype = "dashed", color = "grey45") +
  geom_hline(yintercept = -log10(0.05), linetype = "dashed", color = "grey45") +
  scale_color_manual(values = c("Not significant" = "grey65", "Significant" = "firebrick")) +
  labs(title = ${JSON.stringify(title + ' — Synthetic Demonstration')},
       subtitle = "Fixed example values only; thresholds shown at |log2FC| = 1 and adjusted p = 0.05",
       x = "Log2 fold change", y = "-Log10 adjusted p-value", color = "Significance") +
  theme_minimal()
`;

    if (/ma plot/.test(t)) return header + `# Simulated mean expression and fold-change results
n <- 250
demo_data <- data.frame(
  Feature = paste0("Gene_", seq_len(n)),
  baseMean = exp(rnorm(n, 4, 1.2)),
  log2FoldChange = rnorm(n, 0, 1),
  padj = runif(n, 0.0001, 1)
)
demo_data$padj[1:20] <- runif(20, 0.0001, 0.02)
ggplot(demo_data, aes(baseMean, log2FoldChange, color = padj < 0.05)) +
  geom_point(alpha = 0.7) + scale_x_log10() +
  scale_color_manual(values = c("FALSE" = "grey65", "TRUE" = "firebrick")) +
  labs(title = ${JSON.stringify(title + ' — Synthetic Demonstration')},
       subtitle = "Simulated values only", x = "Mean expression (log scale)",
       y = "Log2 fold change", color = "Adjusted p < 0.05") +
  theme_minimal()
`;

    if (/go enrichment.*(bubble|bar)|bubble plot/.test(t)) return header + `# Simulated Gene Ontology enrichment summary
set.seed(314)
demo_data <- data.frame(
  Term = paste0("GO term ", sprintf("%02d", 1:18)),
  GeneCount = sample(5:45, 18, replace = TRUE),
  p.adjust = sort(runif(18, 0.0005, 0.08)),
  Category = rep(c("Biological Process", "Molecular Function", "Cellular Component"), 6)
)
demo_data$Term <- factor(demo_data$Term, levels = rev(demo_data$Term))
if (grepl("bar", tolower(${JSON.stringify(title)}))) {
  ggplot(demo_data, aes(x = GeneCount, y = Term, fill = Category)) +
    geom_col() + labs(title = ${JSON.stringify(title + ' — Synthetic Demonstration')},
      subtitle = "Simulated enrichment results only", x = "Gene count", y = "GO term") +
    theme_minimal()
} else {
  ggplot(demo_data, aes(x = GeneCount, y = Term, size = GeneCount, color = -log10(p.adjust))) +
    geom_point(alpha = 0.85) +
    labs(title = ${JSON.stringify(title + ' — Synthetic Demonstration')},
      subtitle = "Simulated enrichment results only", x = "Gene count", y = "GO term",
      color = "-Log10 adjusted p-value") + theme_minimal()
}
`;

    if (/histogram/.test(t) && /density/.test(t)) return header + `demo_data <- data.frame(Value = c(12,14,15,16,18,19,20,21,22,23,24,25,26,27,28,29,30,31,32,34,35,36,37,38,39,40,41,42,43,44,45,46,47,48,49,50,51,52,53,54,55,56,57,58,60))
ggplot(demo_data, aes(Value)) +
  geom_histogram(aes(y = after_stat(density)), bins = 18, fill = "darkseagreen", color = "white") +
  geom_density(color = "firebrick", linewidth = 1) +
  labs(title = ${JSON.stringify(title + ' — Synthetic Demonstration')}, subtitle = "Simulated values only") +
  theme_minimal()
`;
    if (/histogram/.test(t)) return header + `demo_data <- data.frame(Value = c(12,14,15,16,18,19,20,21,22,23,24,25,26,27,28,29,30,31,32,34,35,36,37,38,39,40,41,42,43,44,45,46,47,48,49,50,51,52,53,54,55,56,57,58,60))
ggplot(demo_data, aes(Value)) +
  geom_histogram(bins = 15, fill = "darkseagreen", color = "white") +
  labs(title = ${JSON.stringify(title + ' — Synthetic Demonstration')}, subtitle = "Simulated values only", x = "Value", y = "Frequency") +
  theme_minimal()
`;
    if (/qq|q-q|quantile/.test(t)) return header + `demo_data <- data.frame(Value = c(14,15,16,17,18,18,19,19,20,20,21,21,22,22,23,23,24,24,25,25,26,26,27,27,28,28,29,30,31,32,33,34))
ggplot(demo_data, aes(sample = Value)) +
  stat_qq() + stat_qq_line(color = "firebrick") +
  labs(title = ${JSON.stringify(title + ' — Synthetic Demonstration')}, subtitle = "Simulated values only") +
  theme_minimal()
`;
    if (/box.?plot/.test(t)) return header + `demo_data <- data.frame(
  Treatment = factor(rep(c("Control", "Treatment A", "Treatment B"), each = 30)),
  Measurement = c(rnorm(30, 20, 3), rnorm(30, 24, 3), rnorm(30, 27, 3))
)
ggplot(demo_data, aes(Treatment, Measurement, fill = Treatment)) +
  geom_boxplot() + labs(title = ${JSON.stringify(title + ' — Synthetic Demonstration')}, subtitle = "Simulated values only") +
  theme_minimal() + theme(legend.position = "none")
`;


    if (/stacked bar graph/.test(t)) return header + `demo_data <- data.frame(
  Treatment = factor(rep(c("Control", "Treatment A", "Treatment B"), each = 2)),
  Variety = factor(rep(c("Variety 1", "Variety 2"), times = 3)),
  Count = c(18, 12, 15, 20, 22, 14)
)

ggplot(demo_data, aes(x = Treatment, y = Count, fill = Variety)) +
  geom_col(position = "stack") +
  labs(
    title = ${JSON.stringify(title + ' — Synthetic Demonstration')},
    subtitle = "Simulated category counts only",
    x = "Treatment",
    y = "Count",
    fill = "Variety"
  ) +
  theme_minimal()
`;


    if (/grouped bar graph/.test(t)) return header + `demo_data <- data.frame(
  Treatment = factor(rep(c("Control", "Treatment A", "Treatment B"), each = 40)),
  Variety = factor(rep(c("Variety 1", "Variety 2"), times = 60)),
  Count = c(
    rpois(40, 15),
    rpois(40, 22),
    rpois(40, 20),
    rpois(40, 28),
    rpois(40, 25),
    rpois(40, 35)
  )
)

ggplot(demo_data, aes(x = Treatment, y = Count, fill = Variety)) +
  geom_col(position = position_dodge()) +
  labs(
    title = ${JSON.stringify(title + ' — Synthetic Demonstration')},
    subtitle = "Simulated category counts only",
    x = "Treatment",
    y = "Count",
    fill = "Variety"
  ) +
  theme_minimal()
`;

    if (/bar graph|bar chart|frequency/.test(t)) return header + `demo_data <- data.frame(Treatment = factor(rep(c("Control", "Treatment A", "Treatment B"), c(18, 27, 35))))
ggplot(demo_data, aes(Treatment, fill = Treatment)) +
  geom_bar() + labs(title = ${JSON.stringify(title + ' — Synthetic Demonstration')}, subtitle = "Simulated category counts only", x = "Treatment", y = "Count") +
  theme_minimal() + theme(legend.position = "none")
`;

        // SPECIFIC CORRELATION HEATMAP DEMO
    if (/correlation heatmap/.test(t)) return header + `set.seed(123)

demo_data <- data.frame(
  Plant_Height = rnorm(50, 25, 4),
  Leaf_Length = rnorm(50, 15, 3),
  Yield = rnorm(50, 40, 8),
  Biomass = rnorm(50, 100, 20)
)

demo_data$Yield <- 1.5 * demo_data$Plant_Height +
  0.8 * demo_data$Leaf_Length + rnorm(50, 0, 5)

demo_data$Biomass <- 2 * demo_data$Yield +
  rnorm(50, 0, 15)

cor_matrix <- cor(demo_data, use = "complete.obs")

if (!requireNamespace("corrplot", quietly = TRUE)) {
  install.packages("corrplot")
}

corrplot::corrplot(
  cor_matrix,
  method = "color",
  type = "upper",
  addCoef.col = "black",
  tl.col = "black",
  tl.srt = 45,
  col = colorRampPalette(c("blue", "white", "red"))(200),
  title = ${JSON.stringify(title + ' — Synthetic Demonstration')},
  mar = c(0, 0, 2, 0)
)

`;

    if (/^scatter plot$/.test(t.trim())) return header + `demo_data <- data.frame(
  Plant_Height = c(18,19,20,21,22,23,24,25,26,27,28,29,30,31,32,33,34,35,36,37,38,39,40,41,42,43,44,45,46,47,48,49,50,51,52,53,54,55,56,57,58,59,60,61,62,63,64,65,66,67,68,69,70,71,72,73,74,75,76,77,78,79,80,81,82,83,84,85,86,87)
)

demo_data$Yield <- 1.8 * demo_data$Plant_Height + c(-3,2,1,-2,4,-1,3,0,2,-4,1,3,-2,0,4,-1,2,-3,1,0,2,-1,3,-2,1,4,-3,2,0,1,2,-1,3,-2,0,1,4,-3,2,1,0,-2,3,1,-1,2,0,3,-2,1,4,-3,2,0,1,-2,3,1,0,-1,2,3,-2,1,0,4,-3,2,1,0)

ggplot(demo_data, aes(Plant_Height, Yield)) +
  geom_point(color = "#347a43", alpha = 0.8) +
  labs(
    title = ${JSON.stringify(title + ' — Synthetic Demonstration')},
    subtitle = "Simulated values only",
    x = "Plant height",
    y = "Yield"
  ) +
  theme_minimal()
`;
    if (/line|growth trend|time series/.test(t)) return header + `demo_data <- expand.grid(Week = 1:8, Treatment = c("Control", "Treatment A", "Treatment B"))
demo_data$Height <- with(demo_data, 10 + Week * ifelse(Treatment == "Control", 1.1, ifelse(Treatment == "Treatment A", 1.6, 2)) + rnorm(nrow(demo_data), 0, 1))
ggplot(demo_data, aes(Week, Height, color = Treatment, group = Treatment)) +
  stat_summary(fun = mean, geom = "line", linewidth = 1) +
  stat_summary(fun = mean, geom = "point", size = 2) +
  labs(title = ${JSON.stringify(title + ' — Synthetic Demonstration')}, subtitle = "Simulated values only", x = "Week", y = "Measurement") +
  theme_minimal()
`;
    if (/heatmap/.test(t)) return header + `demo_data <- expand.grid(Sample = paste0("Sample_", 1:12), Feature = paste0("Feature_", 1:15))
demo_data$Abundance <- rnorm(nrow(demo_data), 10, 2)
ggplot(demo_data, aes(Sample, Feature, fill = Abundance)) +
  geom_tile() + scale_fill_viridis_c() +
  labs(title = ${JSON.stringify(title + ' — Synthetic Demonstration')}, subtitle = "Simulated values only", x = "Sample", y = "Feature") +
  theme_minimal() + theme(axis.text.x = element_text(angle = 45, hjust = 1))
`;
    if (/pca|principal component/.test(t)) return header + `demo_data <- data.frame(Group = factor(rep(c("Control", "Treatment"), each = 25)),
  PC1 = c(rnorm(25, -1, 1), rnorm(25, 1, 1)), PC2 = rnorm(50))
ggplot(demo_data, aes(PC1, PC2, color = Group)) + geom_point(size = 2.5) +
  labs(title = ${JSON.stringify(title + ' — Synthetic Demonstration')}, subtitle = "Illustrative simulated scores; not a real PCA", x = "PC1", y = "PC2") +
  theme_minimal()
`;

        // ============================================================
    // GO ENRICHMENT CIRCULAR PLOT — FIXED SYNTHETIC DEMO
    // ============================================================
    if (/^go enrichment circular plot$/i.test(t.trim())) return `# SYNTHETIC DEMONSTRATION DATA ONLY
# Fixed illustrative values. NOT real research findings.

if (!requireNamespace("GOplot", quietly = TRUE)) {
  install.packages("GOplot")
}
library(GOplot)

terms <- data.frame(
  category = c("BP", "BP", "BP", "BP", "BP"),
  ID = c("GO:0006952", "GO:0007165", "GO:0009408",
         "GO:0006412", "GO:0006810"),
  term = c("Defense Response", "Signal Transduction",
           "Response to Heat", "Translation",
           "Transport"),
  adj_pval = c(0.001, 0.004, 0.008, 0.015, 0.025),
  genes = c(
    "Gene1, Gene2, Gene3",
    "Gene2, Gene4, Gene5",
    "Gene1, Gene5, Gene6",
    "Gene3, Gene7, Gene8",
    "Gene4, Gene6, Gene8"
  ),
  stringsAsFactors = FALSE
)

genes <- data.frame(
  ID = c("Gene1", "Gene2", "Gene3", "Gene4",
         "Gene5", "Gene6", "Gene7", "Gene8"),
  logFC = c(2.1, -1.5, 1.8, -2.2, 1.2, -0.8, 2.5, -1.1)
)

circ <- circle_dat(terms, genes)

GOCircle(circ, nsub = 5)
`;


       // ============================================================
    // GO CHORD DIAGRAM — FIXED SYNTHETIC DEMO
    // ============================================================
    if (/^go chord diagram$/i.test(t.trim())) return `# SYNTHETIC DEMONSTRATION DATA ONLY
# Fixed illustrative values. NOT real research findings.

if (!requireNamespace("circlize", quietly = TRUE)) {
  install.packages("circlize")
}
library(circlize)

links <- data.frame(
  Gene = c(
    "Gene1", "Gene2", "Gene3", "Gene4",
    "Gene5", "Gene6", "Gene7", "Gene8",
    "Gene1", "Gene3", "Gene5", "Gene7",
    "Gene2", "Gene4", "Gene6", "Gene8"
  ),
  GO = c(
    "Defense", "Defense", "Defense", "Defense",
    "Signaling", "Signaling", "Signaling", "Signaling",
    "Stress", "Stress", "Stress", "Stress",
    "Metabolism", "Metabolism", "Metabolism", "Metabolism"
  )
)

link_matrix <- table(links$Gene, links$GO)

circlize::chordDiagram(
  link_matrix,
  transparency = 0.25,
  annotationTrack = c("name", "grid"),
  annotationTrackHeight = c(0.08, 0.05),
  preAllocateTracks = 1
)

circlize::circos.clear()
`;
}


function openSyntheticFigure(script) {
    selectScript(script);
    const repositoryDemo = buildSyntheticRepositoryCode(script);
    currentCode = repositoryDemo !== null
        ? repositoryDemo
        : (String(script.category || "").startsWith("viz_") || (script.category === "proteomics" && /(volcano|venn|localization|domain|go enrichment|western blot|densitometr|plot|heatmap)/i.test(script.title))
            ? buildSyntheticFigureCode(script)
            : buildSyntheticAnalysisCode(script));
    if (codePreview) {
        codePreview.textContent = currentCode;
        if (window.Prism) Prism.highlightElement(codePreview);
    }
    if (copyBtn) copyBtn.disabled = false;
    if (downloadBtn) downloadBtn.disabled = false;
    showStatus("Synthetic demonstration code is ready. Simulated data are not research findings.");
    if (editor) editor.scrollIntoView({ behavior: "smooth", block: "start" });
}

function renderScripts() {
    if (!scriptList) return;

    const searchTerm = searchInput
        ? searchInput.value.toLowerCase().trim()
        : "";

const filteredScripts = scripts.filter(script => {
    // Searching ignores the selected category.
    const matchesCategory =
        searchTerm !== "" ||
        activeCategory === "all" ||
        script.category === activeCategory;

    // Collect searchable information.
    const searchableText = [
        script.title,
        script.description,
        categoryLabels[script.category] || ""
    ].join(" ").toLowerCase();

    // Convert text into individual words.
    const searchableWords = searchableText
        .replace(/[^a-z0-9]+/g, " ")
        .trim()
        .split(/\s+/);

    // Every typed word must match the beginning of a word.
    const searchWords = searchTerm.split(/\s+/).filter(Boolean);

    const matchesSearch =
        searchWords.length === 0 ||
        searchWords.every(queryWord =>
            searchableWords.some(word =>
                word.startsWith(queryWord)
            )
        );

    const matchesFavorite =
        !showingFavorites || isFavorite(script.id);

    return matchesCategory && matchesSearch && matchesFavorite;
});


    scriptList.innerHTML = "";

    if (filteredScripts.length === 0) {
        scriptList.innerHTML =
            '<p class="empty-results">No scripts found in this category.</p>';
        return;
    }

    filteredScripts.forEach(script => {
        const card = document.createElement("div");

        card.className = "script-card";
        card.dataset.id = script.id;
        card.setAttribute("role", "button");
        card.setAttribute("tabindex", "0");

        if (activeScript && activeScript.id === script.id) {
            card.classList.add("selected");
        }

        card.innerHTML = `
            <h3>${escapeHTML(script.title)}</h3>
            <p>${escapeHTML(script.description)}</p>
            <span class="script-category">
                ${escapeHTML(categoryLabels[script.category] || script.category)}
            </span>
            ${hasSyntheticFigureOption(script) ? `
                <div class="script-card-actions">
                    <button type="button" class="card-action-btn uploaded-action" data-action="uploaded" data-id="${script.id}">Use My Dataset</button>
                    <button type="button" class="card-action-btn synthetic-action" data-action="synthetic" data-id="${script.id}">Try Synthetic Data</button>
                </div>
            ` : ""}
        `;

        scriptList.appendChild(card);
    });
}


/* ==========================================
   LIVE REPOSITORY SEARCH
   ========================================== */

if (searchInput) {
    searchInput.addEventListener("input", () => {
        const hasSearch = searchInput.value.trim().length > 0;

        // A search covers all repository categories.
        if (hasSearch) {
            showingFavorites = false;

            if (favoritesBtn) {
                favoritesBtn.classList.remove("active");
            }

            document.querySelectorAll(".category").forEach(button => {
                button.classList.remove("active");
            });
        } else {
            // Restore the selected category when search is cleared.
            document.querySelectorAll(".category").forEach(button => {
                button.classList.toggle(
                    "active",
                    button.dataset.category === activeCategory
                );
            });
        }

        renderScripts();
    });
}


// SCRIPT CARD KEYBOARD ACCESSIBILITY
scriptList.addEventListener("keydown", event => {
    if (event.target.closest(".card-action-btn")) return;
    const card = event.target.closest(".script-card");
    if (!card || (event.key !== "Enter" && event.key !== " ")) return;
    event.preventDefault();
    const selectedScript = scripts.find(script => String(script.id) === card.dataset.id);
    if (selectedScript) {
        selectScript(selectedScript);
        if (editor) editor.scrollIntoView({ behavior: "smooth", block: "start" });
    }
});

// SCRIPT CARD CLICK EVENT
scriptList.addEventListener("click", event => {
    const card = event.target.closest(".script-card");
    if (!card) return;

    const selectedScript = scripts.find(script => String(script.id) === card.dataset.id);
    if (!selectedScript) return;

    const actionButton = event.target.closest(".card-action-btn");
    if (actionButton) {
        event.stopPropagation();
        if (actionButton.dataset.action === "synthetic") {
            openSyntheticFigure(selectedScript);
        } else {
            selectScript(selectedScript);
            if (editor) editor.scrollIntoView({ behavior: "smooth", block: "start" });
        }
        return;
    }

    selectScript(selectedScript);
    if (editor) editor.scrollIntoView({ behavior: "smooth", block: "start" });
});

/* =========================================================
   18. COPY CODE
   ========================================================= */

if (copyBtn) {
    copyBtn.addEventListener("click", async () => {
        if (!currentCode.trim()) {
            showStatus("No code available to copy.");
            return;
        }

        try {
            if (navigator.clipboard && window.isSecureContext) {
                await navigator.clipboard.writeText(currentCode);
            } else {
                const textArea = document.createElement("textarea");

                textArea.value = currentCode;
                textArea.style.position = "fixed";
                textArea.style.left = "-9999px";

                document.body.appendChild(textArea);
                textArea.select();

                const success = document.execCommand("copy");
                textArea.remove();

                if (!success) {
                    throw new Error("Copy failed");
                }
            }

            showStatus("R code copied successfully!");
        } catch (error) {
            showStatus("Copy failed. Please select the code manually.");
        }
    });
}

/* =========================================================
   19. DOWNLOAD R SCRIPT
   ========================================================= */

if (downloadBtn) {
    downloadBtn.addEventListener("click", () => {
        if (!currentCode || !activeScript) {
            showStatus("Select a script first.");
            return;
        }

        const blob = new Blob(
            [currentCode],
            { type: "text/plain;charset=utf-8" }
        );

        const url = URL.createObjectURL(blob);
        const link = document.createElement("a");

        const filename = activeScript.title
            .toLowerCase()
            .replace(/[^a-z0-9]+/g, "_")
            .replace(/^_|_$/g, "");

        link.href = url;
        link.download = filename + ".R";

        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);

        URL.revokeObjectURL(url);

        showStatus("R script downloaded.");
    });
}

/* =========================================================
   20. DATASET UPLOAD
   ========================================================= */


/* =========================================================
   ROS RAW INSTRUMENT WORKBOOK RECOGNITION + CLEANING
   This feature is confined to the existing Repository uploader.
   The separate ROS Analysis slide is not modified.
========================================================= */
let rosRawWorkbookForExport = null;
let rosCleanedRowsForExport = [];
let rosCleanedColumnsForExport = [];
let rosCleanerQcRows = [];
let rosCleanerSampleRows = [];

function rosCleanText(value) {
    return value === null || value === undefined ? "" : String(value).trim();
}
function rosCleanNumber(value) {
    if (value === null || value === undefined || value === "") return null;
    if (typeof value === "number") return Number.isFinite(value) ? value : null;
    const n = Number(String(value).replace(/,/g, "").trim());
    return Number.isFinite(n) ? n : null;
}
function isAgroCodeRosInstrumentWorkbook(workbook) {
    if (!workbook || !Array.isArray(workbook.SheetNames) || workbook.SheetNames.length !== 2) return false;
    const first = XLSX.utils.sheet_to_json(workbook.Sheets[workbook.SheetNames[0]], {
        header: 1, raw: true, defval: null, blankrows: true
    });
    const meta = first[0] || [];
    const header = first[7] || [];
    return rosCleanText(meta[0]).toLowerCase() === "treatment" &&
        rosCleanText(meta[1]).toLowerCase() === "genotype" &&
        /^cycle\s*nr\.?$/i.test(rosCleanText(header[0])) &&
        /^time\s*\[s\]$/i.test(rosCleanText(header[1])) &&
        /^temp\.?\s*\[°?c\]$/i.test(rosCleanText(header[2]));
}

function cleanAgroCodeRosInstrumentWorkbook(workbook, filename) {
    const rowsOut = [];
    const allSamples = new Map();
    const qcMap = new Map();
    const duplicateKeys = new Set();
    let missingSignals = 0;

    const timepointMatch = String(filename || "").match(/(\d+(?:\.\d+)?)\s*dpi/i);
    const timepoint = timepointMatch
        ? `${Number(timepointMatch[1])} dpi`
        : "Not specified";

    const expectedWells = new Set();

    "ABCDEF".split("").forEach(letter => {
        for (let group = 1; group <= 10; group++) {
            expectedWells.add(letter + group);
        }
    });

    workbook.SheetNames.forEach(sheetName => {
        const grid = XLSX.utils.sheet_to_json(
            workbook.Sheets[sheetName],
            {
                header: 1,
                raw: true,
                defval: null,
                blankrows: true
            }
        );

        if (grid.length < 9) {
            throw new Error(
                `${sheetName}: expected metadata rows 1–4, headers on row 8, and readings from row 9.`
            );
        }

        const meta = grid[0] || [];
        const genotypes = (grid[1] || []).slice(1, 6).map(rosCleanText);
        const treatmentRow1 = grid[2] || [];
        const treatmentRow2 = grid[3] || [];
        const header = grid[7] || [];

        if (
            rosCleanText(meta[0]).toLowerCase() !== "treatment" ||
            rosCleanText(meta[1]).toLowerCase() !== "genotype"
        ) {
            throw new Error(
                `${sheetName}: cells A1 and B1 must be Treatment and Genotype.`
            );
        }

        if (genotypes.length !== 5 || genotypes.some(x => !x)) {
            throw new Error(
                `${sheetName}: genotype labels must be in B2:F2.`
            );
        }

        const treatment1 = rosCleanText(treatmentRow1[0]);
        const treatment2 = rosCleanText(treatmentRow2[0]);

        if (!treatment1 || !treatment2 || treatment1 === treatment2) {
            throw new Error(
                `${sheetName}: two distinct treatment names are required in A3 and A4.`
            );
        }

        const wells = [];
        const seen = new Set();

        header.slice(3).forEach((value, offset) => {
            const well = rosCleanText(value);

            if (!well) return;

            const match = well.match(/^([A-F])(10|[1-9])$/);

            if (!match) {
                throw new Error(
                    `${sheetName}: unsupported well header "${well}". Expected A1–F10.`
                );
            }

            if (seen.has(well)) {
                throw new Error(
                    `${sheetName}: duplicate well header ${well}.`
                );
            }

            seen.add(well);

            const group = Number(match[2]);

            wells.push({
                well,
                col: offset + 3,
                replicate: match[1],
                treatment: group <= 5 ? treatment1 : treatment2,
                genotype: genotypes[(group - 1) % 5]
            });
        });

        if (
            seen.size !== 60 ||
            [...expectedWells].some(w => !seen.has(w))
        ) {
            throw new Error(
                `${sheetName}: expected all 60 well columns A1–F10 exactly once; found ${seen.size}.`
            );
        }

        grid.slice(8).forEach((measurement, index) => {
            if (
                !measurement ||
                measurement.every(v => v === null || v === undefined || v === "")
            ) {
                return;
            }

            const cycle = rosCleanNumber(measurement[0]);
            const timeS = rosCleanNumber(measurement[1]);
            const temp = rosCleanNumber(measurement[2]);

            if (cycle === null || timeS === null) {
                throw new Error(
                    `${sheetName}, row ${index + 9}: Cycle Nr. and Time [s] must be numeric.`
                );
            }

            wells.forEach(sample => {
                const raw = measurement[sample.col];
                const signal = rosCleanNumber(raw);

                if (
                    signal === null &&
                    raw !== null &&
                    raw !== undefined &&
                    raw !== ""
                ) {
                    throw new Error(
                        `${sheetName}, row ${index + 9}, ${sample.well}: signal must be numeric or blank.`
                    );
                }

                if (signal === null) {
                    missingSignals++;
                }

                const duplicate =
                    `${sheetName}|${sample.well}|${cycle}`;

                if (duplicateKeys.has(duplicate)) {
                    throw new Error(
                        `Duplicate reading for ${sample.well}, cycle ${cycle}, ${sheetName}.`
                    );
                }

                duplicateKeys.add(duplicate);

                // Column names and order match the requested Excel layout.
                const record = {
                    Timepoint: timepoint,
                    Treatment: sample.treatment,
                    Genotype: sample.genotype,
                    Biological_Replicate: sample.replicate,
                    Well: sample.well,
                    Sample_ID: `${sheetName}_${sample.treatment}_${sample.genotype}_${sample.well}`,
                    Cycle: cycle,
                    Time_s: timeS,
                    Time_min: timeS / 60,
                    Temperature_C: temp,
                    ROS_Signal_Raw: signal,
                    Source_Worksheet: sheetName
                };

                rowsOut.push(record);

                const sampleKey = record.Sample_ID;

                if (!allSamples.has(sampleKey)) {
                    allSamples.set(sampleKey, []);
                }

                allSamples.get(sampleKey).push(record);

                const groupKey = [
                    sheetName,
                    sample.treatment,
                    sample.genotype
                ].join("|");

                if (!qcMap.has(groupKey)) {
                    qcMap.set(groupKey, []);
                }

                qcMap.get(groupKey).push(record);
            });
        });
    });

    // One summary row per biological sample.
    const sampleSummary = [...allSamples.values()].map(points => {
        const valid = points
            .map(p => p.ROS_Signal_Raw)
            .filter(Number.isFinite);

        const first = points[0];

        return {
            Timepoint: first.Timepoint,
            Treatment: first.Treatment,
            Genotype: first.Genotype,
            Biological_Replicate: first.Biological_Replicate,
            Well: first.Well,
            Sample_ID: first.Sample_ID,
            Number_of_Cycles: points.length,
            Missing_ROS_Values: points.length - valid.length,
            Minimum_Signal: valid.length ? Math.min(...valid) : "",
            Maximum_Signal: valid.length ? Math.max(...valid) : "",
            Mean_Signal: valid.length
                ? valid.reduce((a, b) => a + b, 0) / valid.length
                : ""
        };
    });

    // Quality-control summary.
    const qcRows = [...qcMap.entries()].map(([key, points]) => {
        const [sheet, treatment, genotype] = key.split("|");

        const samples = new Set(points.map(p => p.Sample_ID));

        const valid = points
            .map(p => p.ROS_Signal_Raw)
            .filter(Number.isFinite);

        const cycleCounts = sampleSummary
            .filter(x =>
                x.Source_Worksheet === sheet &&
                x.Treatment === treatment &&
                x.Genotype === genotype
            )
            .map(x => x.Number_of_Cycles);

        return {
            Source_Worksheet: sheet,
            Treatment: treatment,
            Genotype: genotype,
            Number_of_Wells: samples.size,
            Number_of_Cycles: cycleCounts.length
                ? Math.min(...cycleCounts)
                : 0,
            Expected_Cycles: cycleCounts.length
                ? Math.max(...cycleCounts)
                : 0,
            Missing_ROS_Values: points.length - valid.length,
            Minimum_Signal: valid.length ? Math.min(...valid) : "",
            Maximum_Signal: valid.length ? Math.max(...valid) : ""
        };
    });

    return {
        rows: rowsOut,
        samples: sampleSummary,
        qc: qcRows,
        missingSignals,
        timepoint
    };
}

function rosCleanerCell(value) {
    if (value === null || value === undefined || value === "") return "";
    return String(value).replace(/[&<>"']/g, ch => ({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[ch]));
}
function renderRosRawCleaner(filename, result) {
    const panel = document.getElementById("rosRawCleaner");
    if (!panel) return;
    rosCleanedRowsForExport = result.rows;
    rosCleanedColumnsForExport = Object.keys(result.rows[0] || {});
    rosCleanerQcRows = result.qc;
    rosCleanerSampleRows = result.samples;
    panel.hidden = false;
    document.getElementById("rosCleanerDescription").textContent =
        `${filename} was converted into a long-format dataset. Timepoint detected: ${result.timepoint || "Not specified"}.`;
    document.getElementById("rosCleanerQcBadge").textContent = result.missingSignals === 0 ? "QC passed" : "QC review";
    document.getElementById("rosCleanerQcBadge").classList.toggle("warning", result.missingSignals > 0);
    const stats = [
        [result.samples.length,"Biological samples"],
        [new Set(result.rows.map(r=>r.Cycle)).size,"Measurement cycles"],
        [result.rows.length.toLocaleString(),"ROS measurements"],
        [result.missingSignals.toLocaleString(),"Missing signal values"]
    ];
    document.getElementById("rosCleanerStats").innerHTML = stats.map(([n,label]) =>
        `<div class="ros-cleaner-stat"><strong>${n}</strong><span>${label}</span></div>`).join("");
    document.getElementById("rosCleanerQcBody").innerHTML = result.qc.map(row =>
        `<tr>${Object.values(row).map(v=>`<td>${rosCleanerCell(v)}</td>`).join("")}</tr>`).join("");
    const preview = result.rows.slice(0,12);
    document.getElementById("rosCleanerPreviewHead").innerHTML =
        `<tr>${rosCleanedColumnsForExport.map(c=>`<th>${rosCleanerCell(c)}</th>`).join("")}</tr>`;
    document.getElementById("rosCleanerPreviewBody").innerHTML = preview.map(row =>
        `<tr>${rosCleanedColumnsForExport.map(c=>`<td>${rosCleanerCell(row[c])}</td>`).join("")}</tr>`).join("");
}
function downloadRosCleanedCsv() {
    if (!rosCleanedRowsForExport.length) return;
    const cell = value => {
        const s = value === null || value === undefined ? "" : String(value);
        return /[",\n\r]/.test(s) ? `"${s.replace(/"/g,'""')}"` : s;
    };
    const csv = [rosCleanedColumnsForExport.map(cell).join(","), ...rosCleanedRowsForExport.map(row =>
        rosCleanedColumnsForExport.map(c=>cell(row[c])).join(","))].join("\r\n");
    const blob = new Blob(["\ufeff",csv],{type:"text/csv;charset=utf-8;"});
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a"); a.href=url; a.download="AgroCode_ROS_Cleaned_Data.csv";
    document.body.appendChild(a); a.click(); a.remove(); URL.revokeObjectURL(url);
}

function downloadRosCleanedWorkbook() {
    if (!rosCleanedRowsForExport.length || !window.XLSX) return;

    const out = XLSX.utils.book_new();

    const rosHeaders = [
        "Timepoint",
        "Treatment",
        "Genotype",
        "Biological_Replicate",
        "Well",
        "Sample_ID",
        "Cycle",
        "Time_s",
        "Time_min",
        "Temperature_C",
        "ROS_Signal_Raw",
        "Source_Worksheet"
    ];

    // Explicit headers guarantee the exact requested column order.
    const rosData = XLSX.utils.json_to_sheet(
        rosCleanedRowsForExport.map(row => {
            const ordered = {};
            rosHeaders.forEach(header => {
                ordered[header] = row[header] ?? "";
            });
            return ordered;
        }),
        { header: rosHeaders }
    );

    function setSheetLayout(ws, widths, lastColumn, lastRow) {
        ws["!cols"] = widths.map(wch => ({ wch }));
        if (lastRow > 1) {
            ws["!autofilter"] = {
                ref: XLSX.utils.encode_range({
                    s: { r: 0, c: 0 },
                    e: { r: lastRow - 1, c: lastColumn - 1 }
                })
            };
        }
        // Freeze the header row in Excel-compatible SheetJS builds.
        ws["!freeze"] = {
            xSplit: 0,
            ySplit: 1,
            topLeftCell: "A2",
            activePane: "bottomLeft",
            state: "frozen"
        };
    }

    // Apply readable numeric formats without changing the underlying values.
    const rosRange = XLSX.utils.decode_range(rosData["!ref"]);
    for (let row = 1; row <= rosRange.e.r; row++) {
        ["G", "H", "I", "J", "K"].forEach(col => {
            const cell = rosData[`${col}${row + 1}`];
            if (cell && typeof cell.v === "number") {
                cell.t = "n";
                cell.z = col === "I" ? "0.0000" :
                    (col === "H" ? "0.000" :
                    (col === "J" ? "0.0" : "0.000"));
            }
        });
    }

    setSheetLayout(rosData,
        [16, 18, 14, 22, 10, 38, 12, 14, 14, 18, 20, 20],
        rosHeaders.length,
        rosRange.e.r + 1
    );

    const sampleHeaders = [
        "Timepoint", "Treatment", "Genotype",
        "Biological_Replicate", "Well", "Sample_ID",
        "Number_of_Cycles", "Missing_ROS_Values",
        "Minimum_Signal", "Maximum_Signal", "Mean_Signal"
    ];
    const sampleSheet = XLSX.utils.json_to_sheet(
        rosCleanerSampleRows.map(row => {
            const ordered = {};
            sampleHeaders.forEach(header => ordered[header] = row[header] ?? "");
            return ordered;
        }),
        { header: sampleHeaders }
    );
    setSheetLayout(sampleSheet,
        [16, 18, 14, 22, 10, 38, 20, 20, 18, 18, 18],
        sampleHeaders.length,
        rosCleanerSampleRows.length + 1
    );

    const qcHeaders = [
        "Source_Worksheet", "Treatment", "Genotype",
        "Number_of_Wells", "Number_of_Cycles", "Expected_Cycles",
        "Missing_ROS_Values", "Minimum_Signal", "Maximum_Signal"
    ];
    const qcSheet = XLSX.utils.json_to_sheet(
        rosCleanerQcRows.map(row => {
            const ordered = {};
            qcHeaders.forEach(header => ordered[header] = row[header] ?? "");
            return ordered;
        }),
        { header: qcHeaders }
    );
    setSheetLayout(qcSheet,
        [22, 18, 14, 18, 20, 18, 22, 18, 18],
        qcHeaders.length,
        rosCleanerQcRows.length + 1
    );

    const readme = [
        ["AGROCODE — CLEANED ROS DATASET"],
        ["ROS_Data contains the original instrument signal values in long format."],
        ["Each well is one biological sample; cycles are repeated measurements within that sample."],
        ["No averaging, normalization, baseline correction, or signal transformation is applied to ROS_Data."],
        ["Time_min is calculated as Time_s / 60."],
        ["Signal units are not assigned; confirm units using the instrument protocol."],
        [""],
        ["WORKSHEET GUIDE"],
        ["ROS_Data", "One row per well per measurement cycle; use this sheet for kinetics and analysis."],
        ["Sample_Summary", "One row per biological sample, with descriptive signal summaries."],
        ["QC_Report", "Completeness and signal-range checks by source worksheet, treatment, and genotype."],
        ["Data_Dictionary", "Definitions of all variables in ROS_Data."],
        ["Raw_*", "Original instrument worksheets copied into this workbook."]
    ];
    const readmeSheet = XLSX.utils.aoa_to_sheet(readme);
    readmeSheet["!cols"] = [{ wch: 34 }, { wch: 105 }];

    const dictionary = [
        { Variable: "Timepoint", Definition: "Experimental timepoint, such as 0 dpi; Not specified if absent from the filename." },
        { Variable: "Treatment", Definition: "Treatment assigned in the original instrument workbook." },
        { Variable: "Genotype", Definition: "Genotype assigned in the original instrument workbook." },
        { Variable: "Biological_Replicate", Definition: "Biological replicate identified by plate row A–F." },
        { Variable: "Well", Definition: "Instrument well identifier, such as A1 or F10." },
        { Variable: "Sample_ID", Definition: "Unique identifier combining source worksheet, treatment, genotype, and well." },
        { Variable: "Cycle", Definition: "Instrument measurement cycle." },
        { Variable: "Time_s", Definition: "Elapsed assay time in seconds, copied from the instrument." },
        { Variable: "Time_min", Definition: "Elapsed assay time in minutes, calculated as Time_s divided by 60." },
        { Variable: "Temperature_C", Definition: "Recorded temperature in degrees Celsius." },
        { Variable: "ROS_Signal_Raw", Definition: "Original instrument ROS signal; unchanged." },
        { Variable: "Source_Worksheet", Definition: "Name of the original instrument worksheet." }
    ];
    const dictionarySheet = XLSX.utils.json_to_sheet(dictionary);
    dictionarySheet["!cols"] = [{ wch: 25 }, { wch: 100 }];

    XLSX.utils.book_append_sheet(out, readmeSheet, "README");
    XLSX.utils.book_append_sheet(out, rosData, "ROS_Data");
    XLSX.utils.book_append_sheet(out, sampleSheet, "Sample_Summary");
    XLSX.utils.book_append_sheet(out, qcSheet, "QC_Report");
    XLSX.utils.book_append_sheet(out, dictionarySheet, "Data_Dictionary");

    if (rosRawWorkbookForExport) {
        rosRawWorkbookForExport.SheetNames.forEach(name => {
            const rawName = (`Raw_${name}`).slice(0, 31);
            XLSX.utils.book_append_sheet(
                out,
                rosRawWorkbookForExport.Sheets[name],
                rawName
            );
        });
    }

    XLSX.writeFile(out, "AgroCode_ROS_Cleaned_Workbook.xlsx", {
        bookType: "xlsx",
        compression: true
    });
}

function handleDatasetUpload(file) {
    if (!file) return;

    const cleanerPanel = document.getElementById("rosRawCleaner");
    if (cleanerPanel) cleanerPanel.hidden = true;
    rosRawWorkbookForExport = null;
    rosCleanedRowsForExport = [];
    rosCleanedColumnsForExport = [];
    rosCleanerQcRows = [];
    rosCleanerSampleRows = [];

    const extension = file.name.split(".").pop().toLowerCase();

    if (!["csv", "xlsx", "xls"].includes(extension)) {
        if (fileStatus) {
            fileStatus.textContent =
                "Unsupported file. Upload CSV or Excel.";
        }

        return;
    }

    setActiveDataset(file.name);

    if (fileStatus) {
        fileStatus.textContent = "Reading dataset...";
    }

    if (extension === "csv") {
        if (!window.Papa) {
            if (fileStatus) {
                fileStatus.textContent =
                    "Papa Parse library is missing.";
            }

            return;
        }

        Papa.parse(file, {
            header: true,
            skipEmptyLines: true,

            complete: function (results) {
                uploadedDataset = results.data;

                displayUploadedDataset(
                    file.name,
                    results.meta.fields || [],
                    results.data.length
                );
            },

            error: function () {
                if (fileStatus) {
                    fileStatus.textContent =
                        "Unable to read CSV file.";
                }
            }
        });
    } else {
        if (!window.XLSX) {
            if (fileStatus) {
                fileStatus.textContent =
                    "SheetJS library is missing.";
            }

            return;
        }

        const reader = new FileReader();

        reader.onload = function (event) {
            try {
                const workbook = XLSX.read(
                    event.target.result,
                    { type: "array" }
                );

                if (isAgroCodeRosInstrumentWorkbook(workbook)) {
                    const cleaned = cleanAgroCodeRosInstrumentWorkbook(workbook, file.name);
                    rosRawWorkbookForExport = workbook;
                    uploadedDataset = cleaned.rows;
                    uploadedDatasetColumns = Object.keys(cleaned.rows[0] || {});
                    displayUploadedDataset(file.name, uploadedDatasetColumns, cleaned.rows.length);
                    renderRosRawCleaner(file.name, cleaned);
                    if (fileStatus) fileStatus.textContent =
                        "Original ROS workbook processed successfully: " + file.name;
                    return;
                }

                // Keep the existing generic Excel upload behavior for all other workbooks.
                const firstSheet =
                    workbook.Sheets[workbook.SheetNames[0]];

                const rows = XLSX.utils.sheet_to_json(firstSheet);

                uploadedDataset = rows;

                const columns = rows.length
                    ? Object.keys(rows[0])
                    : [];

                displayUploadedDataset(
                    file.name,
                    columns,
                    rows.length
                );
            } catch (error) {
                if (fileStatus) {
                    fileStatus.textContent =
                        "Unable to read Excel file.";
                }
            }
        };

        reader.readAsArrayBuffer(file);
    }
}
// Detect and read the selected dataset
if (datasetFile) {
    datasetFile.addEventListener("change", function () {
        const file = this.files[0];

        if (file) {
            handleDatasetUpload(file);
        }
    });
}

function displayUploadedDataset(filename, columns, rowCount) {
    if (fileStatus) {
        fileStatus.textContent =
            "Dataset uploaded successfully: " + filename;
    }

    if (datasetInfo) {
        datasetInfo.innerHTML =
            "<strong>Dataset:</strong> " + escapeHTML(filename) +
            "<br><strong>Rows:</strong> " + rowCount +
            "<br><strong>Columns:</strong> " + columns.length +
            "<br><strong>Variables:</strong> " +
            escapeHTML(columns.join(", "));

        datasetInfo.classList.add("visible");
    }

    setActiveDataset(filename);
    // Highlight the Choose Dataset button
const uploadButton = document.querySelector(
    'label[for="datasetFile"]'
);

if (uploadButton) {
    uploadButton.textContent = "✓ " + filename;
    uploadButton.title = filename;
    uploadButton.classList.add("file-selected");
}
    uploadedDatasetColumns = columns || [];
    

    if (activeScript) {
        renderCustomization(activeScript);
        updateCode();
    }

    showStatus("Dataset loaded. Select your variables.");
}




// ==========================================
// RESET UPLOADED DATASET
// ==========================================

function resetDatasetUpload() {

    // Clear the uploaded dataset and detected columns
    uploadedDataset = null;
    uploadedDatasetColumns = [];

    // Clear the ROS raw-workbook cleaning preview and export state.
    rosRawWorkbookForExport = null;
    rosCleanedRowsForExport = [];
    rosCleanedColumnsForExport = [];
    rosCleanerQcRows = [];
    rosCleanerSampleRows = [];
    const rosCleanerPanel = document.getElementById("rosRawCleaner");
    if (rosCleanerPanel) rosCleanerPanel.hidden = true;

    // Reset active dataset information
    activeDatasetFilename = "your_dataset.csv";
    activeObjectName = "data";

    // Remove saved dataset information
    localStorage.removeItem(DATASET_STORAGE);
    localStorage.removeItem(OBJECT_STORAGE);

    // Clear the file input
    if (datasetFile) {
        datasetFile.value = "";
    }

    // Restore the Choose Dataset label
    const uploadButton = document.querySelector(
        'label[for="datasetFile"]'
    );

    if (uploadButton) {
        uploadButton.textContent = "Choose Dataset";
        uploadButton.title = "";
        uploadButton.classList.remove("file-selected");
    }

    // Reset upload status
    if (fileStatus) {
        fileStatus.textContent = "No dataset uploaded.";
    }

    // Clear dataset information display
    if (datasetInfo) {
        datasetInfo.innerHTML = "";
        datasetInfo.classList.remove("visible");
    }

    // Rebuild the active script without old dataset variables
    if (activeScript) {
        renderCustomization(activeScript);
        updateCode();
    }

    showStatus("Dataset reset successfully. You can upload a new file.");
}

// Connect the Reset Dataset button
if (resetDatasetBtn) {
    resetDatasetBtn.addEventListener(
        "click",
        resetDatasetUpload
    );
}

const downloadRosXlsxButton = document.getElementById("downloadRosCleanedXlsx");
const downloadRosCsvButton = document.getElementById("downloadRosCleanedCsv");
if (downloadRosXlsxButton) downloadRosXlsxButton.addEventListener("click", downloadRosCleanedWorkbook);
if (downloadRosCsvButton) downloadRosCsvButton.addEventListener("click", downloadRosCleanedCsv);
/* =========================================================
   21. EXAMPLE DATASETS
   ========================================================= */

function generateFieldExperimentData() {
    const headers = [
        "Date", "Block", "Variety", "Treatment", "Season",
        "Temperature", "Humidity", "Rainfall", "Soil_pH",
        "Nitrogen", "Phosphorus", "Potassium",
        "Pest_Count", "Disease_Incidence", "Plant_Height",
        "Biomass", "Germination_Rate", "Yield"
    ];

    const rows = [];
    const varieties = ["NSIC Rc222", "NSIC Rc298", "PSB Rc18", "PSB Rc82"];
    const treatments = ["Control", "Organic", "Inorganic"];
    const seasons = ["Wet", "Dry"];

    for (let block = 1; block <= 4; block++) {
        for (let v = 0; v < varieties.length; v++) {
            for (let t = 0; t < treatments.length; t++) {
                for (let rep = 1; rep <= 5; rep++) {
                    const i = rows.length;
                    const temperature = 25 + (i % 9) * 0.7 + Math.sin(i) * 1.5;
                    const humidity = 65 + (i % 7) * 3 + Math.cos(i) * 4;
                    const rainfall = 40 + (i % 13) * 8 + (block * 3);
                    const soilPH = 5.5 + (i % 8) * 0.15;
                    const nitrogen = 30 + (i % 10) * 4 + (t * 5);
                    const phosphorus = 12 + (i % 6) * 2.5 + (t * 2);
                    const potassium = 18 + (i % 9) * 3;
                    const pestCount = (i * 7 + block * 3) % 24;
                    const disease = Math.min(95, 8 + (i % 11) * 5 + pestCount);
                    const treatmentEffect = [0, 0.7, 1.2][t];
                    const varietyEffect = [0.2, 0.6, 0.9, 0.4][v];

                    const height =
                        65 + varietyEffect * 8 + treatmentEffect * 7 +
                        (i % 12) * 1.4 + (humidity - 75) * 0.08;

                    const biomass =
                        18 + varietyEffect * 3 + treatmentEffect * 4 +
                        (i % 10) * 0.9;

                    const germination =
                        Math.min(100, 72 + treatmentEffect * 7 +
                        varietyEffect * 5 + (i % 9) * 2);

                    const yieldValue =
                        2.5 + varietyEffect * 0.6 + treatmentEffect * 0.8 +
                        (rainfall / 200) + (soilPH - 6) * 0.15 -
                        (disease / 180) + (i % 7) * 0.08;

                    const date = new Date(2026, 0, 1 + i);

                    rows.push([
                        date.toISOString().slice(0, 10),
                        "Block " + block,
                        varieties[v],
                        treatments[t],
                        seasons[i % 2],
                        Number(temperature.toFixed(1)),
                        Number(Math.min(98, humidity).toFixed(1)),
                        Number(rainfall.toFixed(1)),
                        Number(soilPH.toFixed(2)),
                        Number(nitrogen.toFixed(1)),
                        Number(phosphorus.toFixed(1)),
                        Number(potassium.toFixed(1)),
                        pestCount,
                        Number(disease.toFixed(1)),
                        Number(height.toFixed(1)),
                        Number(biomass.toFixed(2)),
                        Number(germination.toFixed(1)),
                        Number(Math.max(1, yieldValue).toFixed(2))
                    ]);
                }
            }
        }
    }

    return { headers, rows };
}

function generateWeatherData() {
    const headers = [
        "Date", "Month", "Temperature", "Humidity",
        "Rainfall", "Wind_Speed", "Solar_Radiation"
    ];

    const rows = [];

    for (let i = 0; i < 365; i++) {
        const date = new Date(2025, 0, 1 + i);
        const month = date.getMonth() + 1;

        const temperature =
            27 + 3.5 * Math.sin((i / 365) * Math.PI * 2) +
            Math.sin(i * 0.7) * 1.8;

        const humidity =
            72 + 12 * Math.sin((i / 365) * Math.PI * 2 + 1) +
            Math.cos(i * 0.4) * 5;

        const rainfall =
            Math.max(0, 8 + 12 * Math.sin((i / 365) * Math.PI * 2 + 2) +
            Math.sin(i * 1.3) * 10);

        const windSpeed = 3 + Math.abs(Math.sin(i * 0.3)) * 7;
        const solarRadiation = 14 + Math.max(0, Math.sin(i * 0.05)) * 9;

        rows.push([
            date.toISOString().slice(0, 10),
            month,
            Number(temperature.toFixed(1)),
            Number(Math.min(98, Math.max(40, humidity)).toFixed(1)),
            Number(rainfall.toFixed(1)),
            Number(windSpeed.toFixed(1)),
            Number(solarRadiation.toFixed(1))
        ]);
    }

    return { headers, rows };
}

function generateSoilData() {
    const headers = [
        "Sample_ID", "Location", "Soil_Type", "Soil_pH",
        "Organic_Matter", "Nitrogen", "Phosphorus",
        "Potassium", "Moisture", "Bulk_Density"
    ];

    const rows = [];
    const locations = ["North", "South", "East", "West"];
    const soilTypes = ["Clay", "Loam", "Sandy"];

    for (let i = 1; i <= 200; i++) {
        const soilIndex = i % 3;

        rows.push([
            "S" + String(i).padStart(3, "0"),
            locations[i % 4],
            soilTypes[soilIndex],
            Number((5.2 + (i % 15) * 0.12).toFixed(2)),
            Number((1.2 + (i % 12) * 0.18).toFixed(2)),
            Number((15 + (i % 20) * 2.1).toFixed(1)),
            Number((8 + (i % 14) * 1.7).toFixed(1)),
            Number((20 + (i % 18) * 2.3).toFixed(1)),
            Number((18 + (i % 16) * 2.5).toFixed(1)),
            Number((1.1 + soilIndex * 0.15 + (i % 8) * 0.025).toFixed(3))
        ]);
    }

    return { headers, rows };
}

const fieldData = generateFieldExperimentData();
const weatherData = generateWeatherData();
const soilData = generateSoilData();

const exampleDatasetList = [
    {
        name: "Agricultural Field Experiment",
        filename: "agricultural_field_experiment.csv",
        description:
            "Field experiment data with crop varieties, treatments, blocks, plant measurements, and yield.",
        rows: fieldData.rows,
        headers: fieldData.headers,
        icon: "🌾",
        topics: "ANOVA, descriptive statistics, correlation, regression, boxplots, histograms",
        count: "240 observations"
    },
    {
        name: "Daily Weather Monitoring",
        filename: "daily_weather_monitoring.csv",
        description:
            "One year of daily weather observations for time-series graphs and relationship analysis.",
        rows: weatherData.rows,
        headers: weatherData.headers,
        icon: "🌦️",
        topics: "Line graphs, time series, correlation, descriptive statistics, scatter plots",
        count: "365 observations"
    },
    {
        name: "Soil Properties Survey",
        filename: "soil_properties_survey.csv",
        description:
            "Soil samples from different locations and soil types with chemical and physical measurements.",
        rows: soilData.rows,
        headers: soilData.headers,
        icon: "🧪",
        topics: "Frequency tables, descriptive statistics, boxplots, histograms, group comparisons",
        count: "200 observations"
    }
];

function convertDatasetToCSV(dataset) {
    const escapeCSV = value => {
        const text = String(value ?? "");
        return '"' + text.replace(/"/g, '""') + '"';
    };

    return [
        dataset.headers.map(escapeCSV).join(","),
        ...dataset.rows.map(row => row.map(escapeCSV).join(","))
    ].join("\n");
}

function downloadExampleDataset(dataset) {
    const csv = "\uFEFF" + convertDatasetToCSV(dataset);
    const blob = new Blob([csv], {
        type: "text/csv;charset=utf-8;"
    });

    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");

    link.href = url;
    link.download = dataset.filename;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);

    URL.revokeObjectURL(url);
}

function useExampleDataset(dataset) {
    const filename = dataset.filename.replace(
        /\.(csv|xlsx|xls)$/i,
        ""
    ) + ".xlsx";

    setActiveDataset(filename);
    uploadedDataset = dataset.rows;

    displayUploadedDataset(
        filename,
        dataset.headers,
        dataset.rows.length
    );

    showStatus(dataset.name + " is ready to use.");
}

function renderExampleDatasets() {
    if (!exampleDatasets) return;

    exampleDatasets.innerHTML = "";

    exampleDatasetList.forEach((dataset, index) => {
        const card = document.createElement("article");
        card.className = "example-card";

        const filename = dataset.filename.replace(
            /\.(csv|xlsx|xls)$/i,
            ""
        ) + ".xlsx";

        card.innerHTML = `
            <div class="dataset-card-top">
                <span class="dataset-icon">${dataset.icon}</span>
                <span class="dataset-type">EXCEL DATASET</span>
            </div>

            <h3>${dataset.name}</h3>

            <p class="dataset-description">
                ${dataset.description}
            </p>

            <div class="dataset-statistics">
                <div>
                    <strong>${dataset.rows.length}</strong>
                    <span>Observations</span>
                </div>

                <div>
                    <strong>${dataset.headers.length}</strong>
                    <span>Variables</span>
                </div>
            </div>

            <div class="dataset-topics">
                <span class="topics-label">PRACTICE WITH</span>
                <p>${dataset.topics}</p>
            </div>

            <div class="dataset-filename">
                <span>📄</span>
                <span>${filename}</span>
            </div>

            <div class="dataset-actions">
                <button class="download-dataset-btn" type="button">
                    ↓ Download Excel
                </button>

                <button class="use-dataset-btn" type="button">
                    Use Dataset
                </button>
            </div>
        `;

        const downloadBtn = card.querySelector(".download-dataset-btn");
        const useBtn = card.querySelector(".use-dataset-btn");

        downloadBtn.addEventListener("click", () => {
            if (!window.XLSX) {
                showStatus("Excel library is not available.");
                return;
            }

            try {
                const worksheet = XLSX.utils.aoa_to_sheet([
                    dataset.headers,
                    ...dataset.rows
                ]);

                worksheet["!cols"] = dataset.headers.map(header => ({
                    wch: Math.max(String(header).length + 3, 15)
                }));

                const workbook = XLSX.utils.book_new();

                XLSX.utils.book_append_sheet(
                    workbook,
                    worksheet,
                    "Practice Data"
                );

                XLSX.writeFile(workbook, filename);

                showStatus(dataset.name + " downloaded successfully!");
            } catch (error) {
                showStatus("Unable to generate the Excel file.");
                console.error(error);
            }
        });

        useBtn.addEventListener("click", () => {
            useExampleDataset(dataset);

            if (activeScript) {
                renderCustomization(activeScript);
                updateCode();
            }

            document.getElementById("repository").scrollIntoView({
                behavior: "smooth"
            });
        });

        exampleDatasets.appendChild(card);
    });
}

/* =========================================================
   22. STATISTICAL METHOD GUIDE
   ========================================================= */

const methodGuideItems = [
    {
        title: "Descriptive Statistics",
        description:
            "Use to summarize and describe the characteristics of your dataset."
    },
    {
        title: "Correlation Analysis",
        description:
            "Use to measure the strength and direction of association between numeric variables."
    },
    {
        title: "One-Way ANOVA",
        description:
            "Use to compare the means of three or more independent groups when assumptions are appropriate."
    },
    {
        title: "Kruskal-Wallis Test",
        description:
            "Use as a rank-based alternative to one-way ANOVA for independent groups."
    },
    {
        title: "Independent Samples t-Test",
        description:
            "Use to compare the means of two independent groups."
    },
    {
        title: "Principal Component Analysis",
        description:
            "Use to reduce dimensionality and explore patterns among correlated numeric variables."
    },
    {
        title: "Regression Analysis",
        description:
            "Use to model the relationship between a response variable and one or more predictors."
    },
    {
        title: "Dose-Response Analysis",
        description:
            "Use to model how a measured response changes across application doses."
    },
    {
        title: "Genotype by Environment Analysis",
        description:
            "Use for multi-environment agricultural trials to study genotype performance and stability."
    }
];



let activeMethodGuideGroup = null;

const methodGuideCategories = [
    {
        title: "Experimental Design",
        description: "Explore research layouts, treatments, and experimental arrangements.",
        image: "experimental-design.jpg",
        icon: "🌱",
        topics: [
            {
                title: "Completely Randomized Design (CRD)",
                description: "Used when experimental units are relatively homogeneous and treatments are assigned completely at random."
            },
            {
                title: "Randomized Complete Block Design (RCBD)",
                description: "Used when experimental units can be grouped into blocks to control variation."
            },
            {
                title: "Factorial Design",
                description: "Used to investigate two or more factors and their individual and interaction effects."
            },
            {
                title: "Split-Plot Design",
                description: "Used when one factor requires larger experimental units or different randomization."
            }
        ]
    },
    {
        title: "Statistical Methods",
        description: "Explore descriptive statistics, hypothesis tests, and statistical models.",
        image: "statistical-methods.jpg",
        icon: "📊",
        topics: methodGuideItems.map(item => ({
            title: item.title,
            description: item.description
        }))
    },
    {
        title: "Plant and Crop Analysis",
        description: "Methods for crop growth, disease assessment, yield, and treatment response.",
        image: "plant-crop-analysis.jpg",
        icon: "🌿",
        topics: [
            {
                title: "Dose-Response Analysis",
                description: "Models how plant or biological responses change across different treatment doses."
            },
            {
                title: "Genotype by Environment Analysis",
                description: "Evaluates genotype performance and stability across different environments."
            },
            {
                title: "Area Under the Disease Progress Curve (AUDPC)",
                description: "Summarizes disease development over time."
            },
            {
                title: "Germination Analysis",
                description: "Evaluates seed germination percentage and performance across treatments."
            },
            {
                title: "Crop Growth Analysis",
                description: "Examines changes in plant growth measurements over time."
            }
        ]
    },
    {
        title: "Molecular Biology",
        description: "Explore gene expression, differential expression, and functional enrichment.",
        image: "molecular-biology.jpg",
        icon: "🧬",
        topics: [
            {
                title: "GO Enrichment Analysis",
                description: "Identifies enriched biological processes, cellular components, and molecular functions."
            },
            {
                title: "Differential Gene Expression",
                description: "Identifies genes whose expression differs between experimental conditions."
            },
            {
                title: "Log2 Fold Change",
                description: "Measures the direction and magnitude of gene expression differences."
            },
            {
                title: "MA Plot",
                description: "Displays log2 fold change against average normalized expression."
            },
            {
                title: "Gene Expression Heatmap",
                description: "Displays gene expression patterns across samples."
            }
        ]
    }
];

const methodGuideSearch = "";

function renderMethodGuide(searchTerm = "") {
    if (!methodGuide) return;

    const term = searchTerm.toLowerCase().trim();

    methodGuide.innerHTML = "";

    const wrapper = document.createElement("div");
    wrapper.className = "research-guide";

    // HEADER
    const heading = document.createElement("div");
    heading.className = "research-guide-heading";

    heading.innerHTML = `
        <span class="research-guide-eyebrow">
            RESEARCH RESOURCES
        </span>

        <h2>Explore Research Methods</h2>

        <p>
            A collection of statistical methods and analytical
            references for agricultural and biological research.
        </p>
    `;

    wrapper.appendChild(heading);

    // SEARCH BAR
    const searchBox = document.createElement("div");
    searchBox.className = "research-guide-search";

    searchBox.innerHTML = `
        <span>⌕</span>
        <input
            type="search"
            id="methodGuideSearch"
            placeholder="Search research methods..."
            value="${searchTerm.replace(/&/g, "&amp;").replace(/"/g, "&quot;")}"
        >
    `;

    wrapper.appendChild(searchBox);

    // SEARCH EVENT
    const searchInputGuide = searchBox.querySelector("input");

    searchInputGuide.addEventListener("input", event => {
        const cursorPosition = event.target.selectionStart;
        const value = event.target.value;

        renderMethodGuide(value);

        const newInput = document.getElementById("methodGuideSearch");

        if (newInput) {
            newInput.focus();
            newInput.setSelectionRange(cursorPosition, cursorPosition);
        }
    });

    // SELECTED CATEGORY VIEW
    if (activeMethodGuideGroup) {
        const category = methodGuideCategories.find(
            item => item.title === activeMethodGuideGroup
        );

        const backButton = document.createElement("button");
        backButton.className = "guide-back-btn";
        backButton.textContent = "← Back to Research Methods";

        backButton.addEventListener("click", () => {
            activeMethodGuideGroup = null;
            renderMethodGuide(searchTerm);
        });

        wrapper.appendChild(backButton);

        if (!category) {
            methodGuide.appendChild(wrapper);
            return;
        }

        const detailHeading = document.createElement("h3");
        detailHeading.className = "guide-detail-heading";
        detailHeading.textContent = category.title;

        wrapper.appendChild(detailHeading);

        const detailDescription = document.createElement("p");
        detailDescription.className = "guide-detail-description";
        detailDescription.textContent = category.description;

        wrapper.appendChild(detailDescription);

        const filteredTopics = category.topics.filter(topic =>
            `${topic.title} ${topic.description}`
                .toLowerCase()
                .includes(term)
        );

        if (filteredTopics.length === 0) {
            const empty = document.createElement("p");
            empty.className = "guide-empty";
            empty.textContent = "No matching research methods found.";
            wrapper.appendChild(empty);
        }

        filteredTopics.forEach(topic => {
            const card = document.createElement("article");
            card.className = "guide-topic-card";

            const title = document.createElement("h4");
            title.textContent = topic.title;

            const description = document.createElement("p");
            description.textContent = topic.description;

            card.appendChild(title);
            card.appendChild(description);

            wrapper.appendChild(card);
        });

        methodGuide.appendChild(wrapper);
        return;
    }

    // CATEGORY CARDS
    const grid = document.createElement("div");
    grid.className = "research-guide-grid";

    methodGuideCategories.forEach(category => {
        const matches =
            !term ||
            category.title.toLowerCase().includes(term) ||
            category.description.toLowerCase().includes(term) ||
            category.topics.some(topic =>
                `${topic.title} ${topic.description}`
                    .toLowerCase()
                    .includes(term)
            );

        if (!matches) return;

        const card = document.createElement("button");
        card.type = "button";
        card.className = "research-guide-card";

        card.innerHTML = `
            <div class="research-guide-image">
                <img
                    src="${category.image}"
                    alt="${category.title}"
                    loading="lazy"
                >
            </div>

            <div class="research-guide-card-content">
                <div class="research-guide-icon">
                    ${category.icon}
                </div>

                <div class="research-guide-card-text">
                    <h3>${category.title}</h3>
                    <p>${category.description}</p>
                    <span>Explore methods →</span>
                </div>
            </div>
        `;

        card.addEventListener("click", () => {
            activeMethodGuideGroup = category.title;
            renderMethodGuide(searchInputGuide.value);
        });

        grid.appendChild(card);
    });

    wrapper.appendChild(grid);

    // ASSUMPTIONS AND INTERPRETATION GUIDE
    const guideBanner = document.createElement("button");
    guideBanner.type = "button";
    guideBanner.className = "assumptions-guide-banner";

    guideBanner.innerHTML = `
        <div class="assumptions-guide-icon">📖</div>

        <div class="assumptions-guide-content">
            <h3>Assumptions and Interpretation Guide</h3>
            <p>
                Learn about normality, homogeneity, independence,
                significance, and interpreting statistical results.
            </p>
        </div>

        <span class="assumptions-guide-arrow">→</span>
    `;

    guideBanner.addEventListener("click", () => {
        activeMethodGuideGroup = "Statistical Methods";
        renderMethodGuide("");
    });

    wrapper.appendChild(guideBanner);

    if (term && grid.children.length === 0) {
        const empty = document.createElement("p");
        empty.className = "guide-empty";
        empty.textContent = "No matching research categories found.";
        wrapper.appendChild(empty);
    }

    methodGuide.appendChild(wrapper);
}


/* =========================================================
   23. INITIALIZE APPLICATION
   ========================================================= */

function initializeAgroCode() {
    createVisualizationSubcategories();
    setupCategoryListeners();

    renderScripts();
    renderExampleDatasets();
    renderMethodGuide();

    updateDatasetDisplay();

    if (scripts.length > 0) {
        selectScript(scripts[0]);
    }

    console.log("AgroCode initialized successfully.");
    console.log("Total available scripts:", scripts.length);
}

initializeAgroCode();

/* =========================================================
   AGROCODE - STATISTICAL TEST EXPANSION
   Append this block at the END of the existing script.js
   ========================================================= */

/* =========================
   1. STATISTICAL TEST CATEGORIES
   ========================= */

const statisticalTestCategories = [
    { key: "test_parametric", label: "Parametric Tests" },
    { key: "test_nonparametric", label: "Nonparametric Tests" },
    { key: "test_categorical", label: "Categorical Data Tests" },
    { key: "test_correlation", label: "Correlation and Association" },
    { key: "test_assumptions", label: "Assumption and Diagnostic Tests" },
    { key: "test_posthoc", label: "Post Hoc Tests" }
];

statisticalTestCategories.forEach(category => {
    categoryLabels[category.key] = category.label;
});

/* Move existing tests into their respective subcategories */

const existingTestCategories = {
    10: "test_correlation",
    11: "test_parametric",
    12: "test_nonparametric",
    13: "test_parametric"
};

scripts.forEach(script => {
    if (existingTestCategories[script.id]) {
        script.category = existingTestCategories[script.id];
    }
});

/* =========================
   2. PARAMETRIC TESTS
   ========================= */


addScript(
    58,
    "Paired Samples t-Test",
    "Compare two related measurements, such as before-and-after observations.",
    "test_parametric",
    [
        { key: "before", label: "First measurement", value: "Before" },
        { key: "after", label: "Second measurement", value: "After" }
    ],
    v => (
        "{{import}}\n" +

        "# Extract the paired measurements\n" +
        "before_values <- data[[" + rString(v.before) + "]]\n" +
        "after_values <- data[[" + rString(v.after) + "]]\n\n" +

        "# Validate that both variables are numeric\n" +
        "if (!is.numeric(before_values) || !is.numeric(after_values)) {\n" +
        "  stop('Both measurement variables must be numeric.')\n" +
        "}\n\n" +

        "# Keep only complete pairs\n" +
        "paired_data <- data.frame(\n" +
        "  before = before_values,\n" +
        "  after = after_values\n" +
        ")\n" +
        "paired_data <- paired_data[complete.cases(paired_data), ]\n\n" +

        "# Check the number of valid pairs\n" +
        "if (nrow(paired_data) < 2) {\n" +
        "  stop('At least two complete pairs are required.')\n" +
        "}\n\n" +

        "# Perform paired samples t-test\n" +
        "t.test(\n" +
        "  paired_data$before,\n" +
        "  paired_data$after,\n" +
        "  paired = TRUE\n" +
        ")"
    )
);



addScript(
    59,
    "Two-Way ANOVA",
    "Examine the effects of two categorical factors and their interaction on a numeric response.",
    "test_parametric",
    [
        { key: "response", label: "Response variable", value: "Yield" },
        { key: "factor1", label: "First factor", value: "Fertilizer" },
        { key: "factor2", label: "Second factor", value: "Variety" }
    ],
    v => (
        "{{import}}\n" +

        "# Prepare selected variables\n" +
        "analysis_data <- data.frame(\n" +
        "  response = data[[" + rString(v.response) + "]],\n" +
        "  factor1 = as.factor(data[[" + rString(v.factor1) + "]]),\n" +
        "  factor2 = as.factor(data[[" + rString(v.factor2) + "]] )\n" +
        ")\n\n" +

        "# Validate response variable\n" +
        "if (!is.numeric(analysis_data$response)) {\n" +
        "  stop('The response variable must be numeric.')\n" +
        "}\n\n" +

        "# Remove incomplete observations\n" +
        "analysis_data <- analysis_data[complete.cases(analysis_data), ]\n" +
        "analysis_data$factor1 <- droplevels(analysis_data$factor1)\n" +
        "analysis_data$factor2 <- droplevels(analysis_data$factor2)\n\n" +

        "# Check factor levels\n" +
        "if (nlevels(analysis_data$factor1) < 2 || nlevels(analysis_data$factor2) < 2) {\n" +
        "  stop('Each factor must have at least two valid levels.')\n" +
        "}\n\n" +

        "# Check residual degrees of freedom\n" +
        "if (nrow(analysis_data) <= nlevels(analysis_data$factor1) * nlevels(analysis_data$factor2)) {\n" +
        "  stop('Insufficient observations to estimate the model residual variance.')\n" +
        "}\n\n" +

        "# Perform Two-Way ANOVA, including interaction\n" +
        "model <- aov(response ~ factor1 * factor2, data = analysis_data)\n\n" +
        "summary(model)"
    )
);



addScript(
    60,
    "Factorial ANOVA",
    "Analyze the main and interaction effects of three experimental factors.",
    "test_parametric",
    [
        { key: "response", label: "Response variable", value: "Yield" },
        { key: "factor1", label: "First factor", value: "Fertilizer" },
        { key: "factor2", label: "Second factor", value: "Variety" },
        { key: "factor3", label: "Third factor", value: "Location" }
    ],
    v => (
        "{{import}}\n" +

        "# Prepare analysis variables\n" +
        "analysis_data <- data.frame(\n" +
        "  response = data[[" + rString(v.response) + "]],\n" +
        "  factor1 = as.factor(data[[" + rString(v.factor1) + "]]),\n" +
        "  factor2 = as.factor(data[[" + rString(v.factor2) + "]]),\n" +
        "  factor3 = as.factor(data[[" + rString(v.factor3) + "]])\n" +
        ")\n\n" +

        "# Validate response variable\n" +
        "if (!is.numeric(analysis_data$response)) {\n" +
        "  stop('The response variable must be numeric.')\n" +
        "}\n\n" +

        "# Remove incomplete observations\n" +
        "analysis_data <- analysis_data[complete.cases(analysis_data), ]\n" +
        "analysis_data$factor1 <- droplevels(analysis_data$factor1)\n" +
        "analysis_data$factor2 <- droplevels(analysis_data$factor2)\n" +
        "analysis_data$factor3 <- droplevels(analysis_data$factor3)\n\n" +

        "# Check factor levels\n" +
        "if (any(c(\n" +
        "  nlevels(analysis_data$factor1),\n" +
        "  nlevels(analysis_data$factor2),\n" +
        "  nlevels(analysis_data$factor3)\n" +
        ") < 2)) {\n" +
        "  stop('Each factor must have at least two valid levels.')\n" +
        "}\n\n" +

        "# Check whether residual variance can be estimated\n" +
        "number_of_cells <- with(\n" +
        "  analysis_data,\n" +
        "  nlevels(factor1) * nlevels(factor2) * nlevels(factor3)\n" +
        ")\n" +
        "if (nrow(analysis_data) <= number_of_cells) {\n" +
        "  stop('Insufficient observations to estimate residual variance for this full factorial model.')\n" +
        "}\n\n" +

        "# Fit three-factor factorial ANOVA\n" +
        "model <- aov(response ~ factor1 * factor2 * factor3, data = analysis_data)\n\n" +
        "summary(model)"
    )
);



addScript(
    61,
    "Repeated Measures ANOVA",
    "Compare measurements taken repeatedly from the same experimental units.",
    "test_parametric",
    [
        { key: "response", label: "Response variable", value: "Height" },
        { key: "subject", label: "Subject or plant ID", value: "Plant_ID" },
        { key: "time", label: "Measurement time factor", value: "Week" }
    ],
    v => (
        "{{import}}\n" +
        "library(afex)\n\n" +

        "# Prepare repeated-measures data\n" +
        "analysis_data <- data.frame(\n" +
        "  subject = as.factor(data[[" + rString(v.subject) + "]]),\n" +
        "  time = as.factor(data[[" + rString(v.time) + "]]),\n" +
        "  response = data[[" + rString(v.response) + "]]\n" +
        ")\n\n" +

        "# Validate response variable\n" +
        "if (!is.numeric(analysis_data$response)) {\n" +
        "  stop('The response variable must be numeric.')\n" +
        "}\n\n" +

        "# Remove incomplete observations\n" +
        "analysis_data <- analysis_data[complete.cases(analysis_data), ]\n" +
        "analysis_data$subject <- droplevels(analysis_data$subject)\n" +
        "analysis_data$time <- droplevels(analysis_data$time)\n\n" +

        "# Check minimum requirements\n" +
        "if (nlevels(analysis_data$subject) < 2) {\n" +
        "  stop('At least two subjects are required.')\n" +
        "}\n" +
        "if (nlevels(analysis_data$time) < 2) {\n" +
        "  stop('At least two measurement times are required.')\n" +
        "}\n\n" +

        "# Check for duplicate subject-time observations\n" +
        "observation_counts <- xtabs(~ subject + time, data = analysis_data)\n" +
        "if (any(observation_counts > 1)) {\n" +
        "  stop('Duplicate measurements found for a subject at the same time. Resolve duplicates before analysis.')\n" +
        "}\n\n" +

        "# Retain subjects with complete measurements at every time\n" +
        "complete_subjects <- rownames(observation_counts)[\n" +
        "  rowSums(observation_counts == 1) == ncol(observation_counts)\n" +
        "]\n" +
        "analysis_data <- analysis_data[\n" +
        "  analysis_data$subject %in% complete_subjects, ]\n" +
        "analysis_data$subject <- droplevels(analysis_data$subject)\n" +
        "analysis_data$time <- droplevels(analysis_data$time)\n\n" +

        "if (nlevels(analysis_data$subject) < 2 || nlevels(analysis_data$time) < 2) {\n" +
        "  stop('Not enough complete subjects and measurement times remain for repeated-measures ANOVA.')\n" +
        "}\n\n" +

        "# Perform repeated-measures ANOVA\n" +
        "model <- aov_ez(\n" +
        "  id = 'subject',\n" +
        "  dv = 'response',\n" +
        "  within = 'time',\n" +
        "  data = analysis_data\n" +
        ")\n\n" +

        "nice(model)"
    ),
    ["afex"]
);


addScript(
    62,
    "ANCOVA",
    "Compare group means while controlling for a continuous covariate.",
    "test_parametric",
    [
        { key: "response", label: "Response variable", value: "Yield" },
        { key: "group", label: "Grouping variable", value: "Treatment" },
        { key: "covariate", label: "Covariate", value: "Initial_Height" }
    ],
    v => (
        "{{import}}\n" +
        "# Prepare selected variables using safe internal column names\n" +
        "analysis_data <- data.frame(\n" +
        "  response = data[[" + rString(v.response) + "]],\n" +
        "  group = as.factor(data[[" + rString(v.group) + "]]),\n" +
        "  covariate = data[[" + rString(v.covariate) + "]]\n" +
        ")\n\n" +
        "if (!is.numeric(analysis_data$response) || !is.numeric(analysis_data$covariate)) {\n" +
        "  stop('The response and covariate variables must both be numeric.')\n" +
        "}\n\n" +
        "analysis_data <- analysis_data[complete.cases(analysis_data), ]\n" +
        "analysis_data$group <- droplevels(analysis_data$group)\n" +
        "if (nlevels(analysis_data$group) < 2) stop('At least two groups are required.')\n" +
        "if (nrow(analysis_data) <= nlevels(analysis_data$group) + 1) {\n" +
        "  stop('Insufficient complete observations to estimate the ANCOVA model.')\n" +
        "}\n\n" +
        "model <- lm(response ~ group + covariate, data = analysis_data)\n" +
        "anova(model)\n" +
        "summary(model)\n\n" +
        "# Check homogeneity of regression slopes\n" +
        "interaction_model <- lm(response ~ group * covariate, data = analysis_data)\n" +
        "anova(model, interaction_model)"
    )
);

/* =========================
   3. NONPARAMETRIC TESTS
   ========================= */


addScript(
    63,
    "Mann-Whitney U Test",
    "Compare two independent groups using ranks.",
    "test_nonparametric",
    [
        { key: "response", label: "Numeric or ordinal variable", value: "Yield" },
        { key: "group", label: "Grouping variable", value: "Treatment" },
        { key: "group1", label: "First group to compare", value: "Control" },
        { key: "group2", label: "Second group to compare", value: "Inorganic" }
    ],
    v => (
        "{{import}}\n" +
        "selected_groups <- c(" + rString(v.group1) + ", " +
        rString(v.group2) + ")\n\n" +
        "if (length(unique(selected_groups)) != 2) {\n" +
        "  stop('Please select two different groups.')\n" +
        "}\n\n" +
        "if (!all(selected_groups %in% unique(as.character(data[[" +
        rString(v.group) + "]])))) {\n" +
        "  stop('One or both selected groups were not found in the dataset.')\n" +
        "}\n\n" +
        "test_data <- data[\n" +
        "  as.character(data[[" + rString(v.group) +
        "]]) %in% selected_groups,\n" +
        "  , drop = FALSE\n" +
        "]\n\n" +
        "test_data[[" + rString(v.group) +
        "]] <- factor(test_data[[" + rString(v.group) +
        "]], levels = selected_groups)\n\n" +
        "wilcox.test(\n" +
        "  test_data[[" + rString(v.response) + "]] ~\n" +
        "    test_data[[" + rString(v.group) + "]],\n" +
        "  exact = FALSE\n" +
        ")"
    )
);


addScript(
    64,
    "Wilcoxon Signed-Rank Test",
    "Compare two related measurements using ranks.",
    "test_nonparametric",
    [
        { key: "before", label: "First measurement", value: "Before" },
        { key: "after", label: "Second measurement", value: "After" }
    ],
    v => (
        "{{import}}\n" +
        "wilcox.test(\n" +
        "  data[[" + rString(v.before) + "]],\n" +
        "  data[[" + rString(v.after) + "]],\n" +
        "  paired = TRUE,\n" +
        "  exact = FALSE\n" +
        ")"
    )
);

addScript(
    65,
    "Friedman Test",
    "Compare three or more related groups or repeated measurements.",
    "test_nonparametric",
    [
        { key: "response", label: "Response variable", value: "Height" },
        { key: "treatment", label: "Repeated condition", value: "Treatment" },
        { key: "subject", label: "Subject or block ID", value: "Plant_ID" }
    ],
    v => (
        "{{import}}\n" +
        "analysis_data <- data.frame(\n" +
        "  response = data[[" + rString(v.response) + "]],\n" +
        "  treatment = as.factor(data[[" + rString(v.treatment) + "]]),\n" +
        "  subject = as.factor(data[[" + rString(v.subject) + "]])\n" +
        ")\n\n" +
        "if (!is.numeric(analysis_data$response)) stop('The response variable must be numeric.')\n" +
        "analysis_data <- analysis_data[complete.cases(analysis_data), ]\n" +
        "analysis_data$treatment <- droplevels(analysis_data$treatment)\n" +
        "analysis_data$subject <- droplevels(analysis_data$subject)\n" +
        "if (nlevels(analysis_data$treatment) < 3) stop('At least three repeated conditions are required.')\n" +
        "if (nlevels(analysis_data$subject) < 2) stop('At least two subjects or blocks are required.')\n\n" +
        "cell_counts <- xtabs(~ subject + treatment, data = analysis_data)\n" +
        "if (any(cell_counts > 1)) stop('Duplicate subject-condition measurements found. Resolve duplicates before analysis.')\n" +
        "complete_subjects <- rownames(cell_counts)[rowSums(cell_counts == 1) == ncol(cell_counts)]\n" +
        "analysis_data <- analysis_data[analysis_data$subject %in% complete_subjects, ]\n" +
        "analysis_data$subject <- droplevels(analysis_data$subject)\n" +
        "analysis_data$treatment <- droplevels(analysis_data$treatment)\n" +
        "if (nlevels(analysis_data$subject) < 2) stop('Fewer than two complete subjects remain.')\n\n" +
        "friedman.test(response ~ treatment | subject, data = analysis_data)"
    )
);

addScript(
    66,
    "Sign Test",
    "Test whether the median of one numeric sample equals a specified value.",
    "test_nonparametric",
    [
        { key: "variable", label: "Numeric variable", value: "Height" },
        { key: "mu", label: "Hypothesized median", value: "0" }
    ],
    v => (
        "{{import}}\n" +
        "library(BSDA)\n\n" +
        "SIGN.test(\n" +
        "  data[[" + rString(v.variable) + "]],\n" +
        "  md = " + Number(v.mu) + "\n" +
        ")"
    ),
    ["BSDA"]
);

/* =========================
   4. CATEGORICAL DATA TESTS
   ========================= */

addScript(
    67,
    "Chi-Square Test of Independence",
    "Determine whether two categorical variables are associated.",
    "test_categorical",
    [
        { key: "var1", label: "First categorical variable", value: "Treatment" },
        { key: "var2", label: "Second categorical variable", value: "Outcome" }
    ],
    v => (
        "{{import}}\n" +
        "tab <- table(\n" +
        "  data[[" + rString(v.var1) + "]],\n" +
        "  data[[" + rString(v.var2) + "]]\n" +
        ")\n\n" +
        "print(tab)\n" +
        "chisq.test(tab)"
    )
);

addScript(
    68,
    "Chi-Square Goodness-of-Fit Test",
    "Determine whether observed frequencies follow an expected distribution.",
    "test_categorical",
    [
        { key: "variable", label: "Categorical variable", value: "Variety" },
        { key: "expected", label: "Expected proportions separated by commas", value: "0.25, 0.25, 0.25, 0.25" }
    ],
    v => (
        "{{import}}\n" +
        "observed <- table(data[[" + rString(v.variable) + "]])\n" +
        "expected_prop <- c(" + v.expected + ")\n\n" +
        "if (length(observed) != length(expected_prop)) {\n" +
        "  stop('The number of expected proportions must match the number of categories.')\n" +
        "}\n\n" +
        "chisq.test(observed, p = expected_prop)"
    )
);

addScript(
    69,
    "Fisher's Exact Test",
    "Test association between categorical variables, particularly with small expected counts.",
    "test_categorical",
    [
        { key: "var1", label: "First categorical variable", value: "Treatment" },
        { key: "var2", label: "Second categorical variable", value: "Outcome" }
    ],
    v => (
        "{{import}}\n" +
        "tab <- table(\n" +
        "  data[[" + rString(v.var1) + "]],\n" +
        "  data[[" + rString(v.var2) + "]]\n" +
        ")\n\n" +
        "print(tab)\n" +
        "fisher.test(tab)"
    )
);

addScript(
    70,
    "McNemar Test",
    "Test changes in paired binary categorical responses.",
    "test_categorical",
    [
        { key: "before", label: "Before measurement", value: "Before" },
        { key: "after", label: "After measurement", value: "After" }
    ],
    v => (
        "{{import}}\n" +
        "tab <- table(\n" +
        "  data[[" + rString(v.before) + "]],\n" +
        "  data[[" + rString(v.after) + "]]\n" +
        ")\n\n" +
        "print(tab)\n" +
        "mcnemar.test(tab)"
    )
);

addScript(
    71,
    "Cochran's Q Test",
    "Compare three or more related binary responses.",
    "test_categorical",
    [
        { key: "columns", label: "Binary response columns separated by commas", value: "Method_A, Method_B, Method_C" }
    ],
    v => (
        "{{import}}\n" +
        "library(DescTools)\n\n" +
        "binary_data <- data[c(" +
        v.columns.split(",").map(x => rString(x.trim())).join(", ") +
        ")]\n\n" +
        "CochranQTest(as.matrix(binary_data))"
    ),
    ["DescTools"]
);

/* =========================
   5. CORRELATION AND ASSOCIATION
   ========================= */

addScript(
    72,
    "Pearson Correlation Test",
    "Measure the strength of linear association between two numeric variables.",
    "test_correlation",
    [
        { key: "x", label: "First numeric variable", value: "Height" },
        { key: "y", label: "Second numeric variable", value: "Yield" }
    ],
    v => (
        "{{import}}\n" +
        "cor.test(\n" +
        "  data[[" + rString(v.x) + "]],\n" +
        "  data[[" + rString(v.y) + "]],\n" +
        "  method = 'pearson'\n" +
        ")"
    )
);

addScript(
    73,
    "Spearman Rank Correlation",
    "Measure monotonic association using ranked observations.",
    "test_correlation",
    [
        { key: "x", label: "First variable", value: "Height" },
        { key: "y", label: "Second variable", value: "Yield" }
    ],
    v => (
        "{{import}}\n" +
        "cor.test(\n" +
        "  data[[" + rString(v.x) + "]],\n" +
        "  data[[" + rString(v.y) + "]],\n" +
        "  method = 'spearman',\n" +
        "  exact = FALSE\n" +
        ")"
    )
);

addScript(
    74,
    "Kendall's Tau Correlation",
    "Measure ordinal association using concordant and discordant pairs.",
    "test_correlation",
    [
        { key: "x", label: "First variable", value: "Height" },
        { key: "y", label: "Second variable", value: "Yield" }
    ],
    v => (
        "{{import}}\n" +
        "cor.test(\n" +
        "  data[[" + rString(v.x) + "]],\n" +
        "  data[[" + rString(v.y) + "]],\n" +
        "  method = 'kendall'\n" +
        ")"
    )
);

/* =========================
   6. ASSUMPTION AND DIAGNOSTIC TESTS
   ========================= */

addScript(
    75,
    "Shapiro-Wilk Normality Test",
    "Test whether a numeric variable is consistent with a normal distribution.",
    "test_assumptions",
    [
        { key: "variable", label: "Numeric variable", value: "Yield" }
    ],
    v => (
        "{{import}}\n" +
        "x <- na.omit(data[[" + rString(v.variable) + "]])\n\n" +
        "if (length(x) < 3 || length(x) > 5000) {\n" +
        "  stop('Shapiro-Wilk requires between 3 and 5000 non-missing observations.')\n" +
        "}\n\n" +
        "shapiro.test(x)"
    )
);

addScript(
    76,
    "Levene's Test",
    "Assess equality of variances across independent groups.",
    "test_assumptions",
    [
        { key: "response", label: "Numeric response variable", value: "Yield" },
        { key: "group", label: "Grouping variable", value: "Treatment" }
    ],
    v => (
        "{{import}}\n" +
        "library(car)\n\n" +
        "leveneTest(\n" +
        "  " + v.response + " ~ as.factor(" + v.group + "),\n" +
        "  data = data\n" +
        ")"
    ),
    ["car"]
);

addScript(
    77,
    "Bartlett's Test",
    "Test whether multiple groups have equal variances under normality.",
    "test_assumptions",
    [
        { key: "response", label: "Numeric response variable", value: "Yield" },
        { key: "group", label: "Grouping variable", value: "Treatment" }
    ],
    v => (
        "{{import}}\n" +
        "bartlett.test(\n" +
        "  data[[" + rString(v.response) + "]] ~\n" +
        "  as.factor(data[[" + rString(v.group) + "]])\n" +
        ")"
    )
);

addScript(
    78,
    "Fligner-Killeen Test",
    "Robust test for homogeneity of variances across groups.",
    "test_assumptions",
    [
        { key: "response", label: "Numeric response variable", value: "Yield" },
        { key: "group", label: "Grouping variable", value: "Treatment" }
    ],
    v => (
        "{{import}}\n" +
        "fligner.test(\n" +
        "  data[[" + rString(v.response) + "]] ~\n" +
        "  as.factor(data[[" + rString(v.group) + "]])\n" +
        ")"
    )
);

addScript(
    79,
    "Durbin-Watson Test",
    "Check for autocorrelation in regression residuals.",
    "test_assumptions",
    [
        { key: "response", label: "Response variable", value: "Yield" },
        { key: "predictor", label: "Predictor variable", value: "Fertilizer" }
    ],
    v => (
        "{{import}}\n" +
        "library(lmtest)\n\n" +
        "model <- lm(" + v.response + " ~ " + v.predictor +
        ", data = data)\n\n" +
        "dwtest(model)"
    ),
    ["lmtest"]
);

addScript(
    80,
    "Breusch-Pagan Test",
    "Test for heteroscedasticity in a regression model.",
    "test_assumptions",
    [
        { key: "response", label: "Response variable", value: "Yield" },
        { key: "predictors", label: "Predictor variables", value: "Fertilizer + Rainfall" }
    ],
    v => (
        "{{import}}\n" +
        "library(lmtest)\n\n" +
        "model <- lm(" + v.response + " ~ " + v.predictors +
        ", data = data)\n\n" +
        "bptest(model)"
    ),
    ["lmtest"]
);

addScript(
    81,
    "Variance Inflation Factor",
    "Identify potential multicollinearity among regression predictors.",
    "test_assumptions",
    [
        { key: "response", label: "Response variable", value: "Yield" },
        { key: "predictors", label: "Predictor variables", value: "Height + Rainfall + Temperature" }
    ],
    v => (
        "{{import}}\n" +
        "library(car)\n\n" +
        "model <- lm(" + v.response + " ~ " + v.predictors +
        ", data = data)\n\n" +
        "vif(model)"
    ),
    ["car"]
);

/* =========================
   7. POST HOC TESTS
   ========================= */

addScript(
    82,
    "Tukey HSD Test",
    "Identify which group means differ after a significant one-way ANOVA.",
    "test_posthoc",
    [
        { key: "response", label: "Response variable", value: "Yield" },
        { key: "group", label: "Grouping variable", value: "Treatment" }
    ],
    v => (
        "{{import}}\n" +
        "model <- aov(" + v.response + " ~ " + v.group +
        ", data = data)\n\n" +
        "summary(model)\n" +
        "TukeyHSD(model)"
    )
);

addScript(
    83,
    "Dunnett's Test",
    "Compare several treatment groups against a control group.",
    "test_posthoc",
    [
        { key: "response", label: "Response variable", value: "Yield" },
        { key: "group", label: "Treatment variable", value: "Treatment" },
        { key: "control", label: "Control group label", value: "Control" }
    ],
    v => (
        "{{import}}\n" +
        "library(multcomp)\n\n" +
        "data[[" + rString(v.group) + "]] <- relevel(\n" +
        "  as.factor(data[[" + rString(v.group) + "]]),\n" +
        "  ref = " + rString(v.control) + "\n" +
        ")\n\n" +
        "model <- aov(" + v.response + " ~ " + v.group + ", data = data)\n\n" +
        "summary(glht(model, linfct = mcp(" + v.group + " = 'Dunnett')))"
    ),
    ["multcomp"]
);

addScript(
    84,
    "Games-Howell Test",
    "Perform pairwise group comparisons when equal variances cannot be assumed.",
    "test_posthoc",
    [
        { key: "response", label: "Response variable", value: "Yield" },
        { key: "group", label: "Grouping variable", value: "Treatment" }
    ],
    v => (
        "{{import}}\n" +
        "library(rstatix)\n\n" +
        "games_howell_test(\n" +
        "  data,\n" +
        "  " + v.response + " ~ " + v.group + "\n" +
        ")"
    ),
    ["rstatix"]
);

addScript(
    85,
    "Dunn's Post Hoc Test",
    "Perform pairwise comparisons following a significant Kruskal-Wallis test.",
    "test_posthoc",
    [
        { key: "response", label: "Response variable", value: "Yield" },
        { key: "group", label: "Grouping variable", value: "Treatment" }
    ],
    v => (
        "{{import}}\n" +
        "library(FSA)\n\n" +
        "kruskal.test(" + v.response + " ~ " + v.group + ", data = data)\n\n" +
        "dunnTest(\n" +
        "  " + v.response + " ~ " + v.group + ",\n" +
        "  data = data,\n" +
        "  method = 'holm'\n" +
        ")"
    ),
    ["FSA"]
);

/* =========================================================
   8. CREATE STATISTICAL TEST SUBCATEGORY MENU
   ========================================================= */

function createStatisticalTestSubcategories() {
    const testingButton = document.querySelector(
        '.category[data-category="testing"]'
    );

    if (!testingButton) return;

    const wrapper = document.createElement("div");
    wrapper.className = "statistical-test-subcategories";

    statisticalTestCategories.forEach(category => {
        const button = document.createElement("button");

        button.className = "category statistical-test-subcategory";
        button.dataset.category = category.key;
        button.textContent = category.label;

        wrapper.appendChild(button);
    });

    testingButton.insertAdjacentElement("afterend", wrapper);

    testingButton.dataset.category = "testing-parent";
    testingButton.textContent = "Statistical Tests";

    testingButton.addEventListener("click", event => {
        event.stopPropagation();
        wrapper.classList.toggle("expanded");
    });

    const style = document.createElement("style");

    style.textContent = `
        .statistical-test-subcategories {
            display: none;
            padding-left: 14px;
            margin: 4px 0 8px;
        }

        .statistical-test-subcategories.expanded {
            display: block;
        }

        .statistical-test-subcategory {
            display: block;
            width: 100%;
            text-align: left;
            font-size: 0.9em;
            margin: 3px 0;
        }

        .statistical-test-subcategory.active {
            font-weight: 600;
        }
    `;

    document.head.appendChild(style);
}

/* =========================================================
   9. REFRESH SCRIPT REPOSITORY
   ========================================================= */

createStatisticalTestSubcategories();

renderScripts();

console.log("Statistical test categories added.");
console.log("Total available scripts:", scripts.length);

/* =========================================
   DATA-DRIVEN SAMPLING SITE MAPPER
========================================= */

let samplingMap = null;
let samplingMarkers = [];

const mapLatitude = document.getElementById("mapLatitude");
const mapLongitude = document.getElementById("mapLongitude");
const mapCategory = document.getElementById("mapCategory");
const mapCategoryValue = document.getElementById("mapCategoryValue");
const mapRecordCount = document.getElementById("mapRecordCount");
const samplingMapStatus = document.getElementById("samplingMapStatus");

// Detect possible coordinate columns
function detectMapColumn(columns, patterns) {
    return columns.find(column =>
        patterns.some(pattern =>
            pattern.test(String(column).toLowerCase().trim())
        )
    ) || "";
}

// Initialize Leaflet
function initializeSamplingMapper() {
    const mapElement = document.getElementById("samplingMap");

    if (!mapElement || typeof L === "undefined") {
        if (samplingMapStatus) {
            samplingMapStatus.textContent =
                "Map library could not be loaded. Check your internet connection.";
        }
        return;
    }

    samplingMap = L.map("samplingMap").setView(
        [12.8797, 121.7740],
        6
    );

    L.tileLayer(
        "https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png",
        {
            attribution: "&copy; OpenStreetMap contributors",
            maxZoom: 19
        }
    ).addTo(samplingMap);

    mapLatitude.addEventListener("change", updateSamplingMarkers);
    mapLongitude.addEventListener("change", updateSamplingMarkers);
    mapCategory.addEventListener("change", updateMapCategoryValues);
    mapCategoryValue.addEventListener("change", updateSamplingMarkers);
}

// Populate mapping controls from uploaded dataset
function prepareSamplingMapper(rows, columns) {
    if (!mapLatitude || !samplingMap) return;

    const latitudeColumn = detectMapColumn(columns, [
        /^latitude$/,
        /^lat$/,
        /latitude/
    ]);

    const longitudeColumn = detectMapColumn(columns, [
        /^longitude$/,
        /^lon$/,
        /^lng$/,
        /longitude/
    ]);

    const categoryColumn = detectMapColumn(columns, [
        /commodity/,
        /category/,
        /type$/,
        /classification/,
        /group/
    ]);

    populateMapSelect(mapLatitude, columns, "Select latitude column");
    populateMapSelect(mapLongitude, columns, "Select longitude column");
    populateMapSelect(mapCategory, columns, "No category filter", true);

    mapLatitude.value = latitudeColumn;
    mapLongitude.value = longitudeColumn;
    mapCategory.value = categoryColumn;

    updateMapCategoryValues();

    if (!latitudeColumn || !longitudeColumn) {
        samplingMapStatus.textContent =
            "Dataset loaded, but latitude and longitude columns were not detected. Select the correct coordinate columns if they are available.";
        mapRecordCount.textContent = "0";
        clearSamplingMarkers();
        return;
    }

    updateSamplingMarkers();
}

// Populate a select element
function populateMapSelect(select, columns, defaultLabel, allowEmpty = false) {
    select.innerHTML = "";

    const defaultOption = document.createElement("option");
    defaultOption.value = "";
    defaultOption.textContent = defaultLabel;
    select.appendChild(defaultOption);

    columns.forEach(column => {
        const option = document.createElement("option");
        option.value = column;
        option.textContent = column;
        select.appendChild(option);
    });
}

// Generate category values dynamically
function updateMapCategoryValues() {
    if (!uploadedDataset || !mapCategory) return;

    const selectedColumn = mapCategory.value;

    mapCategoryValue.innerHTML = "";

    const allOption = document.createElement("option");
    allOption.value = "";
    allOption.textContent = "All records";
    mapCategoryValue.appendChild(allOption);

    if (selectedColumn) {
        const values = [
            ...new Set(
                uploadedDataset
                    .map(row => String(row[selectedColumn] ?? "").trim())
                    .filter(value => value !== "")
            )
        ].sort();

        values.forEach(value => {
            const option = document.createElement("option");
            option.value = value;
            option.textContent = value;
            mapCategoryValue.appendChild(option);
        });
    }

    updateSamplingMarkers();
}

// Remove previous markers
function clearSamplingMarkers() {
    samplingMarkers.forEach(marker => samplingMap.removeLayer(marker));
    samplingMarkers = [];
}

// Display uploaded records on the map
function updateSamplingMarkers() {
    if (!samplingMap || !uploadedDataset) return;

    const latitudeColumn = mapLatitude.value;
    const longitudeColumn = mapLongitude.value;
    const categoryColumn = mapCategory.value;
    const categoryValue = mapCategoryValue.value;

    clearSamplingMarkers();

    if (!latitudeColumn || !longitudeColumn) {
        mapRecordCount.textContent = "0";
        samplingMapStatus.textContent =
            "Select both latitude and longitude columns.";
        return;
    }

    const validRows = uploadedDataset.filter(row => {
        const latitude = Number(row[latitudeColumn]);
        const longitude = Number(row[longitudeColumn]);

        const validCoordinates =
            Number.isFinite(latitude) &&
            Number.isFinite(longitude) &&
            latitude >= -90 &&
            latitude <= 90 &&
            longitude >= -180 &&
            longitude <= 180;

        const matchesCategory =
            !categoryColumn ||
            !categoryValue ||
            String(row[categoryColumn] ?? "").trim() === categoryValue;

        return validCoordinates && matchesCategory;
    });

    validRows.forEach(row => {
        const latitude = Number(row[latitudeColumn]);
        const longitude = Number(row[longitudeColumn]);

        const marker = L.marker([latitude, longitude]).addTo(samplingMap);

        const details = Object.entries(row)
            .map(([key, value]) =>
                "<strong>" + escapeHTML(key) + ":</strong> " +
                escapeHTML(String(value ?? "")) 
            )
            .join("<br>");

        marker.bindPopup(details);

        samplingMarkers.push(marker);
    });

}


/* =========================================
   MOLECULAR BIOLOGY AND OMICS VISUALIZATIONS
========================================= */

// 86. Log2 Fold Change Plot
addScript(
    86,
    "Log2 Fold Change Plot",
    "Visualize positive and negative log2 fold changes for genes or other biological features.",
    "viz_omics",
    [
        { key: "gene", label: "Gene or feature ID column", value: "Gene" },
        { key: "effect", label: "Log2 fold-change column", value: "log2FoldChange" }
    ],
    v => (
        "{{import}}\n" +
        "library(ggplot2)\n" +
        "library(ggrepel)\n\n" +
        "plot_data <- data.frame(\n" +
        "  Gene = data[[" + rString(v.gene) + "]],\n" +
        "  log2FC = as.numeric(data[[" + rString(v.effect) + "]])\n" +
        ") |>\n" +
        "  na.omit()\n\n" +
        "ggplot(plot_data, aes(x = reorder(Gene, log2FC), y = log2FC)) +\n" +
        "  geom_col(aes(fill = log2FC > 0)) +\n" +
        "  geom_hline(yintercept = 0, linetype = 'dashed') +\n" +
        "  coord_flip() +\n" +
        "  labs(title = 'Log2 Fold Change',\n" +
        "       x = 'Gene', y = 'Log2 Fold Change', fill = 'Direction') +\n" +
        "  theme_minimal()"
    ),
    ["ggplot2"]
);

// 87. MA Plot
addScript(
    87,
    "MA Plot",
    "Show log2 fold change against mean normalized expression, highlighting statistically significant features.",
    "viz_omics",
    [
        { key: "baseMean", label: "Mean expression column", value: "baseMean" },
        { key: "effect", label: "Log2 fold-change column", value: "log2FoldChange" },
        { key: "padj", label: "Adjusted p-value column", value: "padj" }
    ],
    v => (
        "{{import}}\n" +
        "library(ggplot2)\n\n" +
        "plot_data <- data.frame(\n" +
        "  MeanExpression = as.numeric(data[[" + rString(v.baseMean) + "]]),\n" +
        "  log2FC = as.numeric(data[[" + rString(v.effect) + "]]),\n" +
        "  padj = as.numeric(data[[" + rString(v.padj) + "]])\n" +
        ") |>\n" +
        "  na.omit()\n\n" +
        "plot_data$Significance <- ifelse(\n" +
        "  plot_data$padj < 0.05, 'Significant', 'Not significant'\n" +
        ")\n\n" +
        "ggplot(plot_data, aes(x = MeanExpression, y = log2FC,\n" +
        "                      color = Significance)) +\n" +
        "  geom_point(alpha = 0.7) +\n" +
        "  geom_hline(yintercept = 0, linetype = 'dashed') +\n" +
        "  scale_x_log10() +\n" +
        "  labs(title = 'MA Plot',\n" +
        "       x = 'Mean Expression', y = 'Log2 Fold Change') +\n" +
        "  theme_minimal()"
    ),
    ["ggplot2"]
);

// 88. GO Enrichment Bubble Plot
addScript(
    88,
    "GO Enrichment Bubble Plot",
    "Display enriched Gene Ontology terms by significance, gene count, and enrichment category.",
    "viz_omics",
    [
        { key: "termsFile", label: "GO enrichment results CSV file", value: "GO_results.csv" },
        { key: "genesFile", label: "Gene log2FC results CSV file", value: "gene_results.csv" }
    ],
    v => (
        "library(GOplot)\n\n" +
        "# GO file must contain: category, ID, term, adj_pval, genes\n" +
        "# Gene file must contain: ID, logFC\n\n" +
        "terms <- read.csv(" + rString(v.termsFile) + ", stringsAsFactors = FALSE)\n" +
        "genes <- read.csv(" + rString(v.genesFile) + ", stringsAsFactors = FALSE)\n\n" +
        "names(terms) <- tolower(names(terms))\n" +
        "names(genes) <- tolower(names(genes))\n\n" +
        "circ <- circle_dat(terms, genes)\n\n" +
        "GOBubble(circ,\n" +
        "         display = 'multiple',\n" +
        "         ID = FALSE,\n" +
        "         table.legend = FALSE)"
    ),
    ["GOplot"]
);

// 89. GO Enrichment Circular Plot
addScript(
    89,
    "GO Enrichment Circular Plot",
    "Create a circular visualization connecting enriched GO terms with gene log2 fold changes.",
    "viz_omics",
    [
        { key: "termsFile", label: "GO enrichment results CSV file", value: "GO_results.csv" },
        { key: "genesFile", label: "Gene log2FC results CSV file", value: "gene_results.csv" }
    ],
    v => (
        "library(GOplot)\n\n" +
        "# GO file must contain: category, ID, term, adj_pval, genes\n" +
        "# Gene file must contain: ID, logFC\n\n" +
        "terms <- read.csv(" + rString(v.termsFile) + ", stringsAsFactors = FALSE)\n" +
        "genes <- read.csv(" + rString(v.genesFile) + ", stringsAsFactors = FALSE)\n\n" +
        "names(terms) <- tolower(names(terms))\n" +
        "names(genes) <- tolower(names(genes))\n\n" +
        "circ <- circle_dat(terms, genes)\n\n" +
        "GOCircle(circ, nsub = 10)"
    ),
    ["GOplot"]
);

// 90. GO Chord Diagram
addScript(
    90,
    "GO Chord Diagram",
    "Show relationships between genes and enriched biological processes using a circular chord diagram.",
    "viz_omics",
    [
        { key: "termsFile", label: "GO enrichment results CSV file", value: "GO_results.csv" },
        { key: "genesFile", label: "Gene log2FC results CSV file", value: "gene_results.csv" }
    ],
    v => (
        "library(GOplot)\n\n" +
        "# GO file must contain: category, ID, term, adj_pval, genes\n" +
        "# Gene file must contain: ID, logFC\n\n" +
        "terms <- read.csv(" + rString(v.termsFile) + ", stringsAsFactors = FALSE)\n" +
        "genes <- read.csv(" + rString(v.genesFile) + ", stringsAsFactors = FALSE)\n\n" +
        "names(terms) <- tolower(names(terms))\n" +
        "names(genes) <- tolower(names(genes))\n\n" +
        "circ <- circle_dat(terms, genes)\n" +
        "chord <- chord_dat(\n" +
        "  circ,\n" +
        "  genes = genes[, c('id', 'logfc')],\n" +
        "  process = unique(circ$term)\n" +
        ")\n\n" +
        "GOChord(chord,\n" +
        "        gene.order = 'logFC',\n" +
        "        limit = c(0, 5))"
    ),
    ["GOplot"]
);

// 91. GO Enrichment Bar Plot
addScript(
    91,
    "GO Enrichment Bar Plot",
    "Rank enriched Gene Ontology terms according to their enrichment scores.",
    "viz_omics",
    [
        { key: "termsFile", label: "GO enrichment results CSV file", value: "GO_results.csv" },
        { key: "genesFile", label: "Gene log2FC results CSV file", value: "gene_results.csv" }
    ],
    v => (
        "library(GOplot)\n\n" +
        "# GO file must contain: category, ID, term, adj_pval, genes\n" +
        "# Gene file must contain: ID, logFC\n\n" +
        "terms <- read.csv(" + rString(v.termsFile) + ", stringsAsFactors = FALSE)\n" +
        "genes <- read.csv(" + rString(v.genesFile) + ", stringsAsFactors = FALSE)\n\n" +
        "names(terms) <- tolower(names(terms))\n" +
        "names(genes) <- tolower(names(genes))\n\n" +
        "circ <- circle_dat(terms, genes)\n\n" +
        "GOBar(circ, display = 'multiple')"
    ),
    ["GOplot"]
);

// Refresh the script list so the new visualizations appear.
renderScripts();

console.log("Molecular Biology and Omics visualizations added.");


/* =========================================================
   AGROCODE - PROTEOMICS AND RBPome ANALYSIS
   Added as a repository category using the existing generator.
   ========================================================= */

addScript(
    92,
    "RBP Identification with limma",
    "Compare CL and NoCL protein intensities using log2 fold change, moderated t-tests, and Benjamini-Hochberg correction.",
    "proteomics",
    [
        { key: "protein_id", label: "Protein ID column", value: "Protein" },
        { key: "sample_columns", label: "Sample intensity columns (comma-separated, in group order)", value: "NoCL_1,NoCL_2,CL_1,CL_2" },
        { key: "sample_groups", label: "Sample groups (comma-separated, same order)", value: "NoCL,NoCL,CL,CL" },
        { key: "control_group", label: "Control group", value: "NoCL" },
        { key: "treatment_group", label: "Enriched group", value: "CL" },
        { key: "log_transform", label: "Are intensities already log2 transformed? (yes/no)", value: "no" }
    ],
    v => (
        "{{import}}\n" +
        "library(limma)\n" +
        "library(dplyr)\n\n" +
        "# Enter sample columns in the same order as the group labels.\n" +
        "sample_cols <- trimws(strsplit(" + rString(v.sample_columns) + ", ',')[[1]])\n" +
        "group_labels <- trimws(strsplit(" + rString(v.sample_groups) + ", ',')[[1]])\n" +
        "stopifnot(length(sample_cols) == length(group_labels))\n" +
        "stopifnot(all(sample_cols %in% names(data)))\n\n" +
        "protein_ids <- data[[" + rString(v.protein_id) + "]]\n" +
        "intensity <- as.data.frame(data[, sample_cols, drop = FALSE])\n" +
        "intensity[] <- lapply(intensity, as.numeric)\n" +
        "intensity <- as.matrix(intensity)\n" +
        "rownames(intensity) <- make.unique(as.character(protein_ids))\n" +
        "if (tolower(" + rString(v.log_transform) + ") != 'yes') {\n" +
        "  intensity <- log2(intensity + 1)\n" +
        "}\n\n" +
        "group <- factor(group_labels, levels = c(" + rString(v.control_group) + ", " + rString(v.treatment_group) + "))\n" +
        "design <- model.matrix(~ 0 + group)\n" +
        "colnames(design) <- make.names(levels(group))\n" +
        "fit <- lmFit(intensity, design)\n" +
        "contrast <- makeContrasts(" + rName(v.treatment_group) + "-" + rName(v.control_group) + ", levels = design)\n" +
        "fit2 <- eBayes(contrasts.fit(fit, contrast))\n\n" +
        "rbp_results <- topTable(fit2, number = Inf, adjust.method = 'BH', sort.by = 'P')\n" +
        "rbp_results$Protein <- rownames(rbp_results)\n" +
        "rbp_results$Significant <- rbp_results$adj.P.Val < 0.05\n" +
        "rbp_results$Direction <- ifelse(rbp_results$logFC > 0, 'Enriched in " + String(v.treatment_group).replace(/'/g, '') + "', 'Enriched in " + String(v.control_group).replace(/'/g, '') + "')\n\n" +
        "write.csv(rbp_results, 'RBP_limma_results.csv', row.names = FALSE)\n" +
        "head(rbp_results)"
    ),
    ["limma", "dplyr"]
);

addScript(
    93,
    "Fold Change and Presence/Absence Screening",
    "Calculate average group intensities, log2 fold change, and proteins detected in one group but not the other.",
    "proteomics",
    [
        { key: "protein_id", label: "Protein ID column", value: "Protein" },
        { key: "control_columns", label: "Control intensity columns (comma-separated)", value: "NoCL_1,NoCL_2" },
        { key: "treatment_columns", label: "CL intensity columns (comma-separated)", value: "CL_1,CL_2" }
    ],
    v => (
        "{{import}}\n" +
        "control_cols <- trimws(strsplit(" + rString(v.control_columns) + ", ',')[[1]])\n" +
        "treatment_cols <- trimws(strsplit(" + rString(v.treatment_columns) + ", ',')[[1]])\n" +
        "required_cols <- c(" + rString(v.protein_id) + ", control_cols, treatment_cols)\n" +
        "stopifnot(all(required_cols %in% names(data)))\n\n" +
        "control_mat <- as.data.frame(data[, control_cols, drop = FALSE])\n" +
        "treatment_mat <- as.data.frame(data[, treatment_cols, drop = FALSE])\n" +
        "control_mat[] <- lapply(control_mat, as.numeric)\n" +
        "treatment_mat[] <- lapply(treatment_mat, as.numeric)\n\n" +
        "screen <- data.frame(\n" +
        "  Protein = data[[" + rString(v.protein_id) + "]],\n" +
        "  Mean_NoCL = rowMeans(control_mat, na.rm = TRUE),\n" +
        "  Mean_CL = rowMeans(treatment_mat, na.rm = TRUE)\n" +
        ")\n" +
        "screen$Mean_NoCL[is.nan(screen$Mean_NoCL)] <- NA\n" +
        "screen$Mean_CL[is.nan(screen$Mean_CL)] <- NA\n" +
        "screen$log2FC <- log2((screen$Mean_CL + 1) / (screen$Mean_NoCL + 1))\n" +
        "screen$Detected_NoCL <- !is.na(screen$Mean_NoCL) & screen$Mean_NoCL > 0\n" +
        "screen$Detected_CL <- !is.na(screen$Mean_CL) & screen$Mean_CL > 0\n" +
        "screen$Detection_pattern <- ifelse(\n" +
        "  screen$Detected_CL & !screen$Detected_NoCL, 'CL only',\n" +
        "  ifelse(screen$Detected_NoCL & !screen$Detected_CL, 'NoCL only', 'Detected in both/neither')\n" +
        ")\n\n" +
        "write.csv(screen, 'RBP_fold_change_presence_absence.csv', row.names = FALSE)\n" +
        "head(screen)"
    ),
    []
);

addScript(
    94,
    "RBPome Volcano Plot",
    "Visualize protein log2 fold changes against adjusted p-values from a limma results table.",
    "proteomics",
    [
        { key: "log2fc", label: "Log2 fold-change column", value: "logFC" },
        { key: "padj", label: "Adjusted p-value column", value: "adj.P.Val" },
        { key: "protein_id", label: "Protein ID column", value: "Protein" },
        { key: "cutoff", label: "Adjusted p-value cutoff", value: "0.05" },
        { key: "fc_cutoff", label: "Absolute log2 fold-change cutoff", value: "1" }
    ],
    v => (
        "{{import}}\n" +
        "library(ggplot2)\n\n" +
        "plot_data <- data.frame(\n" +
        "  Protein = data[[" + rString(v.protein_id) + "]],\n" +
        "  log2FC = as.numeric(data[[" + rString(v.log2fc) + "]]),\n" +
        "  padj = as.numeric(data[[" + rString(v.padj) + "]])\n" +
        ") |>\n" +
        "  na.omit()\n\n" +
        "plot_data$Status <- ifelse(\n" +
        "  plot_data$padj < " + Number(v.cutoff || 0.05) + " & abs(plot_data$log2FC) >= " + Number(v.fc_cutoff || 1) + ",\n" +
        "  ifelse(plot_data$log2FC > 0, 'Enriched in CL', 'Enriched in NoCL'),\n" +
        "  'Not significant'\n" +
        ")\n\n" +
        "ggplot(plot_data, aes(log2FC, -log10(pmax(padj, .Machine$double.xmin)), color = Status)) +\n" +
        "  geom_point(alpha = 0.75, size = 1.8) +\n" +
        "  geom_vline(xintercept = c(-" + Number(v.fc_cutoff || 1) + ", " + Number(v.fc_cutoff || 1) + "), linetype = 'dashed') +\n" +
        "  geom_hline(yintercept = -log10(" + Number(v.cutoff || 0.05) + "), linetype = 'dashed') +\n" +
        "  labs(title = 'RBPome: CL vs NoCL', x = 'Log2 fold change', y = '-Log10 adjusted p-value', color = 'Group') +\n" +
        "  theme_minimal()"
    ),
    ["ggplot2"]
);

addScript(
    95,
    "Western Blot Densitometry Analysis",
    "Summarize and compare quantified band intensities across experimental groups. This analyzes measured values; it does not perform the blot experiment.",
    "proteomics",
    [
        { key: "band_intensity", label: "Band intensity column", value: "Band_Intensity" },
        { key: "group", label: "Experimental group column", value: "Group" },
        { key: "target", label: "Target protein (optional label)", value: "Target protein" }
    ],
    v => (
        "{{import}}\n" +
        "library(ggplot2)\n" +
        "library(dplyr)\n\n" +
        "blot_data <- data %>%\n" +
        "  mutate(\n" +
        "    Intensity = as.numeric(.data[[" + rString(v.band_intensity) + "]]),\n" +
        "    Group = as.factor(.data[[" + rString(v.group) + "]])\n" +
        "  ) %>%\n" +
        "  filter(!is.na(Intensity), !is.na(Group))\n\n" +
        "summary_table <- blot_data %>%\n" +
        "  group_by(Group) %>%\n" +
        "  summarise(n = n(), Mean = mean(Intensity), SD = sd(Intensity), .groups = 'drop')\n" +
        "print(summary_table)\n\n" +
        "ggplot(blot_data, aes(Group, Intensity, fill = Group)) +\n" +
        "  geom_boxplot(alpha = 0.6, outlier.shape = NA) +\n" +
        "  geom_jitter(width = 0.12, size = 2) +\n" +
        "  labs(title = " + rString("Western Blot Densitometry: " + v.target) + ", x = 'Experimental group', y = 'Band intensity') +\n" +
        "  theme_minimal() + theme(legend.position = 'none')"
    ),
    ["ggplot2", "dplyr"]
);

addScript(
    96,
    "GO Enrichment Analysis",
    "Run Gene Ontology enrichment from a protein or gene identifier list using clusterProfiler and a matching organism annotation database.",
    "proteomics",
    [
        { key: "gene_id", label: "Gene/protein identifier column", value: "GeneID" },
        { key: "orgdb", label: "Organism annotation package (must match your species)", value: "org.At.tair.db" },
        { key: "keytype", label: "Identifier type in OrgDb", value: "TAIR" },
        { key: "ontology", label: "GO category: BP, MF, or CC", value: "BP" }
    ],
    v => (
        "{{import}}\n" +
        "library(clusterProfiler)\n" +
        "library(" + v.orgdb + ")\n" +
        "library(enrichplot)\n\n" +
        "# IMPORTANT: Replace the OrgDb package and key type to match your organism and identifiers.\n" +
        "gene_ids <- unique(na.omit(as.character(data[[" + rString(v.gene_id) + "]])))\n" +
        "ego <- enrichGO(\n" +
        "  gene = gene_ids,\n" +
        "  OrgDb = " + v.orgdb + ",\n" +
        "  keyType = " + rString(v.keytype) + ",\n" +
        "  ont = " + rString(v.ontology) + ",\n" +
        "  pAdjustMethod = 'BH',\n" +
        "  pvalueCutoff = 0.05,\n" +
        "  qvalueCutoff = 0.05,\n" +
        "  readable = TRUE\n" +
        ")\n" +
        "write.csv(as.data.frame(ego), 'GO_enrichment_results.csv', row.names = FALSE)\n" +
        "dotplot(ego, showCategory = 20)"
    ),
    ["clusterProfiler", "enrichplot"]
);

addScript(
    97,
    "Protein Localization Summary",
    "Summarize annotated protein locations and visualize their distribution.",
    "proteomics",
    [
        { key: "protein_id", label: "Protein ID column", value: "Protein" },
        { key: "location", label: "Subcellular localization column", value: "Localization" }
    ],
    v => (
        "{{import}}\n" +
        "library(dplyr)\n" +
        "library(ggplot2)\n\n" +
        "localization_summary <- data %>%\n" +
        "  filter(!is.na(.data[[" + rString(v.location) + "]]), .data[[" + rString(v.location) + "]] != '') %>%\n" +
        "  count(Localization = .data[[" + rString(v.location) + "]], name = 'Protein_count') %>%\n" +
        "  arrange(desc(Protein_count))\n\n" +
        "print(localization_summary)\n" +
        "ggplot(localization_summary, aes(x = reorder(Localization, Protein_count), y = Protein_count)) +\n" +
        "  geom_col(fill = '#4f8b61') + coord_flip() +\n" +
        "  labs(title = 'RBP Subcellular Localization', x = 'Localization', y = 'Number of proteins') +\n" +
        "  theme_minimal()"
    ),
    ["dplyr", "ggplot2"]
);

addScript(
    98,
    "Pfam Protein Domain Summary",
    "Summarize Pfam domain annotations and visualize the most frequent protein domains.",
    "proteomics",
    [
        { key: "protein_id", label: "Protein ID column", value: "Protein" },
        { key: "domain", label: "Pfam domain ID or name column", value: "Pfam_Domain" }
    ],
    v => (
        "{{import}}\n" +
        "library(dplyr)\n" +
        "library(ggplot2)\n\n" +
        "domain_summary <- data %>%\n" +
        "  filter(!is.na(.data[[" + rString(v.domain) + "]]), .data[[" + rString(v.domain) + "]] != '') %>%\n" +
        "  count(Domain = .data[[" + rString(v.domain) + "]], name = 'Protein_count', sort = TRUE)\n\n" +
        "print(domain_summary)\n" +
        "ggplot(head(domain_summary, 20), aes(x = reorder(Domain, Protein_count), y = Protein_count)) +\n" +
        "  geom_col(fill = '#397b91') + coord_flip() +\n" +
        "  labs(title = 'Most Frequent Pfam Domains', x = 'Pfam domain', y = 'Number of proteins') +\n" +
        "  theme_minimal()"
    ),
    ["dplyr", "ggplot2"]
);

addScript(
    99,
    "RBPome Venn Diagram",
    "Compare protein lists from your study and previous RBPome studies to identify shared and study-specific proteins.",
    "proteomics",
    [
        { key: "list1", label: "First protein-list CSV filename", value: "study_RBPs.csv" },
        { key: "list2", label: "Second protein-list CSV filename", value: "previous_RBPs.csv" },
        { key: "id_column", label: "Protein ID column name in both files", value: "Protein" },
        { key: "name1", label: "First study label", value: "Current study" },
        { key: "name2", label: "Second study label", value: "Previous study" }
    ],
    v => (
        "library(ggVennDiagram)\n\n" +
        "study1 <- read.csv(" + rString(v.list1) + ", stringsAsFactors = FALSE)\n" +
        "study2 <- read.csv(" + rString(v.list2) + ", stringsAsFactors = FALSE)\n\n" +
        "proteins1 <- unique(na.omit(as.character(study1[[" + rString(v.id_column) + "]])))\n" +
        "proteins2 <- unique(na.omit(as.character(study2[[" + rString(v.id_column) + "]])))\n" +
        "protein_sets <- list(\n" +
        "  " + rString(v.name1) + " = proteins1,\n" +
        "  " + rString(v.name2) + " = proteins2\n" +
        ")\n\n" +
        "shared_proteins <- intersect(proteins1, proteins2)\n" +
        "unique_current <- setdiff(proteins1, proteins2)\n" +
        "unique_previous <- setdiff(proteins2, proteins1)\n" +
        "write.csv(data.frame(Protein = shared_proteins), 'Shared_RBPs.csv', row.names = FALSE)\n" +
        "write.csv(data.frame(Protein = unique_current), 'Unique_current_RBPs.csv', row.names = FALSE)\n" +
        "write.csv(data.frame(Protein = unique_previous), 'Unique_previous_RBPs.csv', row.names = FALSE)\n\n" +
        "ggVennDiagram(protein_sets, label_alpha = 0) +\n" +
        "  scale_fill_gradient(low = 'white', high = '#3f8051') +\n" +
        "  labs(title = 'Comparison of RBPome Studies') + theme_void()"
    ),
    ["ggVennDiagram"]
);

// Refresh the repository after adding the new scripts.
renderScripts();
console.log("Proteomics and RBPome analysis scripts added.");



/* ==========================================
   AGROCODE - TWO-SCREEN LANDING NAVIGATION
========================================== */

(function initializeTwoScreenNavigation() {
    const exploreButton = document.querySelector(".hero .main-btn");
    const navLinks = document.querySelectorAll(".navbar nav a");

    function showMainScreen(targetId = "repository") {
        document.body.classList.add("content-view");

        requestAnimationFrame(() => {
            const target = document.getElementById(targetId);
            if (target) {
                target.scrollIntoView({
                    behavior: "smooth",
                    block: "start"
                });
            }
        });
    }

    function showLandingScreen() {
        document.body.classList.remove("content-view");
        window.scrollTo({
            top: 0,
            behavior: "smooth"
        });
    }

    if (exploreButton) {
        exploreButton.addEventListener("click", function (event) {
            event.preventDefault();
            showMainScreen("repository");
        });
    }

    navLinks.forEach(link => {
        link.addEventListener("click", function (event) {
            const href = this.getAttribute("href");

            if (!href || !href.startsWith("#")) return;

            event.preventDefault();

            if (href === "#home") {
                showLandingScreen();
                return;
            }

            showMainScreen(href.slice(1));
        });
    });

    // Start at the landing screen on every fresh page load.
    document.body.classList.remove("content-view");
})();




/* ==========================================================
   AGROCODE - SEPARATE ROS ANALYSIS & VISUALIZATION WORKSPACE
   This module is isolated from the R Code Repository.
========================================================== */
(function initializeROSWorkspace() {
    const byId = id => document.getElementById(id);
    const DPI_POINTS = ["0 dpi", "1 dpi", "3 dpi", "5 dpi"];

const fileInputs = {
    "0 dpi": byId("rosFile0"),
    "1 dpi": byId("rosFile1"),
    "3 dpi": byId("rosFile3"),
    "5 dpi": byId("rosFile5")
};

if (Object.values(fileInputs).some(input => !input)) return;

const ROS_DB_NAME = "AgroCodeROSDatabase";
const ROS_DB_VERSION = 1;
const ROS_STORE_NAME = "dpiDatasets";

    let rosRows = [];
    let filteredRows = [];
    let replicateResults = [];
    let groupSummary = [];
    let kineticsChart = null;
    let aucChart = null;
    let peakChart = null;
    let timePeakChart = null;
    let timepointChart = null;

    let savedDpiDatasets = {};

function openRosDatabase() {
    return new Promise((resolve, reject) => {
        const request = indexedDB.open(ROS_DB_NAME, ROS_DB_VERSION);

        request.onupgradeneeded = event => {
            const db = event.target.result;

            if (!db.objectStoreNames.contains(ROS_STORE_NAME)) {
                db.createObjectStore(ROS_STORE_NAME, {
                    keyPath: "dpi"
                });
            }
        };

        request.onsuccess = () => resolve(request.result);
        request.onerror = () => reject(request.error);
    });
}

async function saveDpiDataset(dataset) {
    const db = await openRosDatabase();

    return new Promise((resolve, reject) => {
        const transaction = db.transaction(ROS_STORE_NAME, "readwrite");
        transaction.objectStore(ROS_STORE_NAME).put(dataset);

        transaction.oncomplete = () => {
            db.close();
            resolve();
        };

        transaction.onerror = () => {
            db.close();
            reject(transaction.error);
        };
    });
}

async function getAllDpiDatasets() {
    const db = await openRosDatabase();

    return new Promise((resolve, reject) => {
        const transaction = db.transaction(ROS_STORE_NAME, "readonly");
        const request = transaction.objectStore(ROS_STORE_NAME).getAll();

        request.onsuccess = () => {
            db.close();
            resolve(request.result || []);
        };

        request.onerror = () => {
            db.close();
            reject(request.error);
        };
    });
}

async function removeDpiDataset(dpi) {
    const db = await openRosDatabase();

    return new Promise((resolve, reject) => {
        const transaction = db.transaction(ROS_STORE_NAME, "readwrite");
        transaction.objectStore(ROS_STORE_NAME).delete(dpi);

        transaction.oncomplete = () => {
            db.close();
            resolve();
        };

        transaction.onerror = () => {
            db.close();
            reject(transaction.error);
        };
    });
}

    const columnAliases = {
        sheet: ["Source_Worksheet", "Source_Sheet", "Source Sheet", "Worksheet", "Sheet"],
        treatment: ["Treatment", "Condition", "Group"],
        genotype: ["Genotype", "Line", "Plant_Genotype"],
        replicate: ["Replicate", "Biological_Replicate", "Biological Replicate", "BioRep"],
        well: ["Well", "Well_ID", "Well ID"],
        sample: ["Sample_ID", "Sample ID", "Sample"],
        cycle: ["Cycle", "Measurement_Cycle", "Measurement Cycle", "Reading"],
        time: [
    "Time_min",
    "Time_minute",
    "Time (min)",
    "Elapsed_min",
    "Assay_Time_min",
    "Time_s",
    "Time_s",
    "Assay_Time_s",
    "Time [s]",
    "Time"
],
        signal: ["ROS_Signal_Raw", "ROS Signal Raw", "ROS_Signal", "Signal", "Luminescence", "RLU"],
        dpi: ["Timepoint", "Timepoint_DPI", "Timepoint DPI", "DPI"],
        temperature: ["Temperature_C", "Temperature"]
    };

    function normalizeKey(value) {
        return String(value ?? "").trim().toLowerCase().replace(/[\s._()-]+/g, "");
    }
    function findColumn(headers, aliases) {
        const normalized = headers.map(h => ({ original: h, key: normalizeKey(h) }));
        for (const alias of aliases) {
            const match = normalized.find(h => h.key === normalizeKey(alias));
            if (match) return match.original;
        }
        return null;
    }
    function finiteNumber(value) {
        if (value === null || value === undefined || value === "") return NaN;
        const n = Number(value);
        return Number.isFinite(n) ? n : NaN;
    }
    function setStatus(message, isError = false) {
        const node = byId("rosFileStatus");
        node.textContent = message;
        node.classList.toggle("error", isError);
    }
    function setSelectOptions(id, values, label) {
        const select = byId(id);
        const previous = select.value;
        select.innerHTML = `<option value="all">All ${label}</option>` +
            values.map(v => `<option value="${escapeHtml(v)}">${escapeHtml(v)}</option>`).join("");
        if (values.includes(previous)) select.value = previous;
    }
    function escapeHtml(value) {
        return String(value ?? "").replace(/[&<>"']/g, ch => ({
            "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;"
        })[ch]);
    }
    function csvCell(value) {
        const s = String(value ?? "");
        return `"${s.replace(/"/g, '""')}"`;
    }
    function downloadCsv(filename, rows) {
        if (!rows.length) return;
        const headers = Object.keys(rows[0]);
        const csv = [headers.map(csvCell).join(","), ...rows.map(row => headers.map(h => csvCell(row[h])).join(","))].join("\r\n");
        const blob = new Blob(["\ufeff" + csv], { type: "text/csv;charset=utf-8;" });
        const url = URL.createObjectURL(blob);
        const a = document.createElement("a");
        a.href = url;
        a.download = filename;
        document.body.appendChild(a);
        a.click();
        a.remove();
        URL.revokeObjectURL(url);
    }
    function groupBy(items, keyFn) {
        const map = new Map();
        items.forEach(item => {
            const key = keyFn(item);
            if (!map.has(key)) map.set(key, []);
            map.get(key).push(item);
        });
        return map;
    }
    function average(values) {
        const valid = values.filter(Number.isFinite);
        return valid.length ? valid.reduce((a, b) => a + b, 0) / valid.length : NaN;
    }
    function standardError(values) {
        const valid = values.filter(Number.isFinite);
        if (valid.length < 2) return 0;
        const mean = average(valid);
        const variance = valid.reduce((sum, x) => sum + (x - mean) ** 2, 0) / (valid.length - 1);
        return Math.sqrt(variance) / Math.sqrt(valid.length);
    }
    function trapezoidAUC(points) {
        const valid = points.filter(p => Number.isFinite(p.time) && Number.isFinite(p.signal))
            .sort((a, b) => a.time - b.time);
        let area = 0;
        for (let i = 1; i < valid.length; i++) {
            const dx = valid[i].time - valid[i - 1].time;
            if (dx > 0) area += dx * (valid[i].signal + valid[i - 1].signal) / 2;
        }
        return area;
    }
function normalizeRows(rawRows, sheetName = "", dpiOverride = null) {

    if (!rawRows.length) {
        throw new Error("The selected worksheet contains no data rows.");
    }

    const headers = Object.keys(rawRows[0]);
    const cols = {};

    Object.keys(columnAliases).forEach(key => {
        cols[key] = findColumn(headers, columnAliases[key]);
    });

    // Identify time in minutes or seconds.
    const timeMinutesColumn = findColumn(headers, [
        "Time_min",
        "Time_minute",
        "Time (min)",
        "Elapsed_min",
        "Assay_Time_min"
    ]);

    const timeSecondsColumn = findColumn(headers, [
        "Time_s",
        "Assay_Time_s",
        "Time [s]"
    ]);

    const timeColumn = timeMinutesColumn || timeSecondsColumn || cols.time;

    const required = [
        "treatment",
        "genotype",
        "replicate",
        "signal"
    ];

    const missing = required.filter(key => !cols[key]);

    if (!timeColumn) missing.push("time");

    if (missing.length) {
        throw new Error(
            "Could not identify required columns: " +
            missing.join(", ") +
            ". Check the ROS_Data worksheet headers."
        );
    }

    const result = [];

    rawRows.forEach((row, index) => {

        let time = finiteNumber(row[timeColumn]);

        // Convert seconds to minutes when the source only has seconds.
        if (!timeMinutesColumn && timeSecondsColumn) {
            time = time / 60;
        }

        const signal = finiteNumber(row[cols.signal]);

        if (!Number.isFinite(time) || !Number.isFinite(signal)) {
            return;
        }

        const well = cols.well ? row[cols.well] : "";
        const replicate = row[cols.replicate];

        const originalSampleId =
            cols.sample && row[cols.sample]
                ? row[cols.sample]
                : [
                    sheetName || (cols.sheet ? row[cols.sheet] : "Sheet"),
                    row[cols.treatment],
                    row[cols.genotype],
                    replicate,
                    well || ""
                ].join("_");

        // Keep identical replicate labels from different DPI datasets separate.
        const sampleId = dpiOverride
            ? `${dpiOverride}::${originalSampleId}`
            : String(originalSampleId);

        result.push({
            sourceSheet: String(sheetName || "Uploaded CSV"),
            treatment: String(row[cols.treatment] ?? "Unspecified"),
            genotype: String(row[cols.genotype] ?? "Unspecified"),
            replicate: String(replicate ?? "Unspecified"),
            well: String(well ?? ""),
            sampleId: String(sampleId),
            cycle: cols.cycle
                ? finiteNumber(row[cols.cycle])
                : index + 1,
            time,
            signal,
            dpi: dpiOverride ||
                (cols.dpi
                    ? String(row[cols.dpi] ?? "Unspecified")
                    : "Unspecified"),
            temperature: cols.temperature
                ? finiteNumber(row[cols.temperature])
                : NaN
        });
    });

    if (!result.length) {
        throw new Error(
            "No valid numeric time/signal observations were found. " +
            "Check the time and ROS signal columns."
        );
    }

    return result;
}
function parseWorkbook(file, dpiOverride) {

    return new Promise((resolve, reject) => {

        const reader = new FileReader();

        reader.onerror = () => {
            reject(new Error("The selected file could not be read."));
        };

        reader.onload = event => {

            try {

                if (file.name.toLowerCase().endsWith(".csv")) {

                    const parsed = Papa.parse(event.target.result, {
                        header: true,
                        skipEmptyLines: true,
                        dynamicTyping: false
                    });

                    if (parsed.errors?.length) {
                        console.warn("CSV parsing warnings:", parsed.errors);
                    }

                    resolve(
                        normalizeRows(
                            parsed.data,
                            "Uploaded CSV",
                            dpiOverride
                        )
                    );

                    return;
                }

                const workbook = XLSX.read(
                    event.target.result,
                    { type: "array" }
                );

                // Prefer the actual cleaned worksheet generated by AgroCode.
                const preferredNames = [
                    "ROS_Data",
                    "ROS_Long_Data"
                ];

                const preferred = workbook.SheetNames.find(name =>
                    preferredNames.some(
                        expected =>
                            normalizeKey(name) === normalizeKey(expected)
                    )
                );

                // If neither standard name exists, inspect worksheet headers.
                const selected = preferred ||
                    workbook.SheetNames.find(name => {

                        const rows = XLSX.utils.sheet_to_json(
                            workbook.Sheets[name],
                            { defval: "" }
                        );

                        if (!rows.length) return false;

                        const headers = Object.keys(rows[0]);

                        const hasSignal = !!findColumn(
                            headers,
                            columnAliases.signal
                        );

                        const hasTime = !!findColumn(headers, [
                            "Time_min",
                            "Time_minute",
                            "Time (min)",
                            "Elapsed_min",
                            "Assay_Time_min",
                            "Time_s",
                            "Assay_Time_s",
                            "Time [s]"
                        ]);

                        return hasSignal && hasTime;
                    });

                if (!selected) {

                    throw new Error(
                        "No compatible ROS worksheet was found. " +
                        "Expected ROS_Data or ROS_Long_Data with time and ROS signal columns."
                    );
                }

                const raw = XLSX.utils.sheet_to_json(
                    workbook.Sheets[selected],
                    { defval: "" }
                );

                resolve(
                    normalizeRows(
                        raw,
                        selected,
                        dpiOverride
                    )
                );

            } catch (error) {

                reject(error);

            }
        };

        if (file.name.toLowerCase().endsWith(".csv")) {
            reader.readAsText(file);
        } else {
            reader.readAsArrayBuffer(file);
        }

    });
}
    function buildReplicateResults(rows) {
        const samples = groupBy(rows, r => r.sampleId);
        return Array.from(samples.values()).map(points => {
            points.sort((a, b) => a.time - b.time);
            const first = points[0];
            const peak = points.reduce((best, p) => p.signal > best.signal ? p : best, points[0]);
            return {
                Worksheet: first.sourceSheet,
                Treatment: first.treatment,
                Genotype: first.genotype,
                Replicate: first.replicate,
                Well: first.well,
                Sample_ID: first.sampleId,
                AUC_signal_min: trapezoidAUC(points),
                Peak_signal: peak.signal,
                Time_to_peak_min: peak.time,
                Number_of_cycles: points.length,
                Timepoint: first.dpi
            };
        });
    }
    function summarizeGroups(results) {
        const groups = groupBy(results, r => [r.Worksheet, r.Treatment, r.Genotype, r.Timepoint].join("|"));
        return Array.from(groups.values()).map(group => {
            const first = group[0];
            const auc = group.map(x => x.AUC_signal_min);
            const peak = group.map(x => x.Peak_signal);
            return {
                Worksheet: first.Worksheet,
                Treatment: first.Treatment,
                Genotype: first.Genotype,
                Timepoint: first.Timepoint,
                Biological_n: group.length,
                Mean_AUC: average(auc),
                SE_AUC: standardError(auc),
                Mean_Peak: average(peak),
                SE_Peak: standardError(peak)
            };
        });
    }
    function currentFilters() {
        const sheet = byId("rosSheetFilter").value;
        const treatment = byId("rosTreatmentFilter").value;
        const genotype = byId("rosGenotypeFilter").value;
        const dpi = byId("rosTimepointFilter").value;
        return rosRows.filter(r =>
            (sheet === "all" || r.sourceSheet === sheet) &&
            (treatment === "all" || r.treatment === treatment) &&
            (genotype === "all" || r.genotype === genotype) &&
            (dpi === "all" || r.dpi === dpi)
        );
    }
    function colorFor(index) {
        const palette = ["#4f8a62", "#c47b45", "#4c7890", "#8b6a9f", "#b2a14d", "#b76565", "#4f9b91"];
        return palette[index % palette.length];
    }
    function destroyChart(chart) { if (chart) chart.destroy(); }
    function chartOptions(yTitle) {
        return {
            responsive: true, maintainAspectRatio: false,
            interaction: { mode: "index", intersect: false },
            plugins: { legend: { position: "bottom", labels: { color: "#dce7dc", usePointStyle: true } } },
            scales: {
                x: { title: { display: true, text: "Assay elapsed time (minutes)", color: "#dce7dc" }, ticks: { color: "#b8c9ba", maxTicksLimit: 12 }, grid: { color: "rgba(255,255,255,.07)" } },
                y: { title: { display: true, text: yTitle, color: "#dce7dc" }, ticks: { color: "#b8c9ba" }, grid: { color: "rgba(255,255,255,.07)" }, beginAtZero: true }
            }
        };
    }
    const rosErrorBarPlugin = {
        id: "rosErrorBars",
        afterDatasetsDraw(chart) {
            const ctx = chart.ctx;
            chart.data.datasets.forEach((dataset, datasetIndex) => {
                const meta = chart.getDatasetMeta(datasetIndex);
                meta.data.forEach((element, pointIndex) => {
                    const point = dataset.data[pointIndex];
                    if (!point || !Number.isFinite(point.se)) return;
                    const x = element.x;
                    const yTop = chart.scales.y.getPixelForValue(point.y + point.se);
                    const yBottom = chart.scales.y.getPixelForValue(Math.max(0, point.y - point.se));
                    ctx.save();
                    ctx.strokeStyle = dataset.borderColor;
                    ctx.lineWidth = 1;
                    ctx.globalAlpha = 0.75;
                    ctx.beginPath();
                    ctx.moveTo(x, yTop); ctx.lineTo(x, yBottom);
                    ctx.moveTo(x - 3, yTop); ctx.lineTo(x + 3, yTop);
                    ctx.moveTo(x - 3, yBottom); ctx.lineTo(x + 3, yBottom);
                    ctx.stroke();
                    ctx.restore();
                });
            });
        }
    };

const rosTimepointErrorBarPlugin = {
    id: "rosTimepointErrorBars",

    afterDatasetsDraw(chart) {

        const ctx = chart.ctx;

        chart.data.datasets.forEach((dataset, datasetIndex) => {

            const meta = chart.getDatasetMeta(datasetIndex);

            meta.data.forEach((element, pointIndex) => {

                const point = dataset.data[pointIndex];

                if (!point || !Number.isFinite(point.se)) return;

                const x = element.x;

                const yTop = chart.scales.y.getPixelForValue(
                    point.y + point.se
                );

                const yBottom = chart.scales.y.getPixelForValue(
                    Math.max(0, point.y - point.se)
                );

                ctx.save();
                ctx.strokeStyle = dataset.borderColor;
                ctx.lineWidth = 1;
                ctx.beginPath();

                ctx.moveTo(x, yTop);
                ctx.lineTo(x, yBottom);

                ctx.moveTo(x - 4, yTop);
                ctx.lineTo(x + 4, yTop);

                ctx.moveTo(x - 4, yBottom);
                ctx.lineTo(x + 4, yBottom);

                ctx.stroke();
                ctx.restore();
            });
        });
    }
};

    function renderKinetics(rows) {
        const sampleGroups = groupBy(rows, r => [r.sourceSheet, r.treatment, r.genotype].join("|"));
        const datasets = [];
        let colorIndex = 0;
        for (const [key, points] of sampleGroups) {
            const samples = groupBy(points, p => p.sampleId);
            const timeMap = new Map();
            for (const sample of samples.values()) {
                sample.forEach(p => {
                    const t = Number(p.time.toFixed(4));
                    if (!timeMap.has(t)) timeMap.set(t, []);
                    timeMap.get(t).push(p.signal);
                });
            }
            const series = Array.from(timeMap.entries()).sort((a, b) => a[0] - b[0])
                .map(([x, values]) => ({ x, y: average(values), se: standardError(values), n: values.length }));
            const color = colorFor(colorIndex++);
            const labelParts = key.split("|");
            datasets.push({
                label: `${labelParts[0]} · ${labelParts[1]} · ${labelParts[2]}`,
                data: series, parsing: false, borderColor: color, backgroundColor: color,
                pointRadius: 1.5, pointHoverRadius: 4, borderWidth: 2, tension: 0.16, fill: false
            });
        }
        destroyChart(kineticsChart);
        kineticsChart = new Chart(byId("rosKineticsChart"), {
            type: "line", data: { datasets },
            plugins: [rosErrorBarPlugin],
            options: {
                responsive: true, maintainAspectRatio: false, parsing: false,
                interaction: { mode: "nearest", intersect: false },
                plugins: {
                    legend: { position: "bottom", labels: { color: "#dce7dc", usePointStyle: true } },
                    tooltip: { callbacks: { label: ctx => {
                        const p = ctx.raw;
                        return `${ctx.dataset.label}: ${Number(p.y).toFixed(2)} ± ${Number(p.se).toFixed(2)} SE (n=${p.n})`;
                    }}}
                },
                scales: {
                    x: { type: "linear", title: { display: true, text: "Time (min)", color: "#dce7dc" }, ticks: { color: "#b8c9ba" }, grid: { color: "rgba(255,255,255,.07)" } },
                    y: { title: { display: true, text: "ROS signal (instrument units)", color: "#dce7dc" }, ticks: { color: "#b8c9ba" }, grid: { color: "rgba(255,255,255,.07)" }, beginAtZero: true }
                }
            }
                });
    }

// ============================================================
// ROS SIGNAL ACROSS DPI TIMEPOINTS
// ============================================================
    function renderTimepointChart(rows) {

    const dpiOrder = ["0 dpi", "1 dpi", "3 dpi", "5 dpi"];

    // Group measurements by biological sample.
    const samples = groupBy(rows, r => r.sampleId);

    // Calculate the average ROS signal per biological replicate.
    const replicateMeans = [];

    for (const points of samples.values()) {

        const first = points[0];

        replicateMeans.push({
            dpi: first.dpi,
            treatment: first.treatment,
            genotype: first.genotype,
            meanSignal: average(points.map(p => p.signal))
        });
    }

    // Group replicate means by treatment and genotype.
    const groups = groupBy(
        replicateMeans,
        r => [r.treatment, r.genotype].join("|")
    );

    const datasets = [];
    let colorIndex = 0;

    for (const [key, values] of groups) {

        const data = [];

        dpiOrder.forEach((dpi, index) => {

            const matching = values.filter(
                r => normalizeKey(r.dpi) === normalizeKey(dpi)
            );

            if (!matching.length) return;

            const signals = matching.map(r => r.meanSignal);

            data.push({
                x: index,
                y: average(signals),
                se: standardError(signals),
                n: signals.length
            });
        });

        const color = colorFor(colorIndex++);

        datasets.push({
            label: key.replace("|", " · "),
            data,
            parsing: false,
            borderColor: color,
            backgroundColor: color,
            pointRadius: 4,
            pointHoverRadius: 6,
            borderWidth: 2,
            tension: 0.16,
            fill: false
        });
    }

    destroyChart(timepointChart);

    timepointChart = new Chart(
        byId("rosTimepointChart"),
        {
            type: "line",

            data: {
                datasets
            },

            options: {
                responsive: true,
                maintainAspectRatio: false,
                parsing: false,

                interaction: {
                    mode: "nearest",
                    intersect: false
                },

                plugins: {
                    legend: {
                        position: "bottom",
                        labels: {
                            color: "#dce7dc",
                            usePointStyle: true
                        }
                    },

                    tooltip: {
                        callbacks: {
                            label: ctx => {
                                const p = ctx.raw;

                                return `${ctx.dataset.label}: ${
                                    Number(p.y).toFixed(2)
                                } ± ${
                                    Number(p.se).toFixed(2)
                                } SE (n=${p.n})`;
                            }
                        }
                    }
                },

                scales: {
                    x: {
                        type: "linear",
                        min: 0,
                        max: 3,

                        title: {
                            display: true,
                            text: "Timepoint (DPI)",
                            color: "#dce7dc"
                        },

                        ticks: {
                            stepSize: 1,
                            color: "#b8c9ba",
                            callback: value => dpiOrder[value] || ""
                        },

                        grid: {
                            color: "rgba(255,255,255,.07)"
                        }
                    },

                    y: {
                        title: {
                            display: true,
                            text: "Mean ROS signal (instrument units)",
                            color: "#dce7dc"
                        },

                        ticks: {
                            color: "#b8c9ba"
                        },

                        grid: {
                            color: "rgba(255,255,255,.07)"
                        },

                        beginAtZero: true
                    }
                }
            },

            plugins: [rosTimepointErrorBarPlugin]
        }
        );
}

function renderMetricChart(canvasId, chartRef, results, metricKey, metricLabel) {
        const groups = groupBy(results, r => [r.Treatment, r.Genotype].join("|"));
        const labels = [];
        const means = [];
        const errors = [];
        for (const [key, values] of groups) {
            labels.push(key.replace("|", " · "));
            const vals = values.map(v => v[metricKey]);
            means.push(average(vals));
            errors.push(standardError(vals));
        }
        destroyChart(chartRef);
        return new Chart(byId(canvasId), {
            type: "bar",
            data: { labels, datasets: [{ label: `Mean ${metricLabel}`, data: means, backgroundColor: labels.map((_, i) => colorFor(i)), borderRadius: 5 }] },
            options: {
                responsive: true, maintainAspectRatio: false,
                plugins: { legend: { display: false }, tooltip: { callbacks: { afterLabel: ctx => `SE: ${errors[ctx.dataIndex].toFixed(2)}` } } },
                scales: {
                    x: { ticks: { color: "#b8c9ba", maxRotation: 40, minRotation: 0 }, grid: { display: false } },
                    y: { title: { display: true, text: `Mean ${metricLabel}`, color: "#dce7dc" }, ticks: { color: "#b8c9ba" }, grid: { color: "rgba(255,255,255,.07)" }, beginAtZero: true }
                }
            }
        });
    }
    function renderTable(results) {
        const body = byId("rosResultsBody");
        if (!results.length) {
            body.innerHTML = '<tr><td colspan="9" class="ros-empty">No samples match the selected filters.</td></tr>';
            return;
        }
        body.innerHTML = results.map(r => `<tr>
            <td>${escapeHtml(r.Worksheet)}</td><td>${escapeHtml(r.Treatment)}</td><td>${escapeHtml(r.Genotype)}</td>
            <td>${escapeHtml(r.Replicate)}</td><td>${escapeHtml(r.Well)}</td>
            <td>${r.AUC_signal_min.toFixed(2)}</td><td>${r.Peak_signal.toFixed(2)}</td>
            <td>${r.Time_to_peak_min.toFixed(2)}</td><td>${r.Number_of_cycles}</td></tr>`).join("");
    }
    function updateDashboard() {
        filteredRows = currentFilters();
        if (!filteredRows.length) {
            setStatus("No observations match the current filters.", true);
            return;
        }
        const selectedIds = new Set(filteredRows.map(r => r.sampleId));
        const selectedResults = replicateResults.filter(r => selectedIds.has(r.Sample_ID));
        const summary = summarizeGroups(selectedResults);
        renderKinetics(filteredRows);
        renderTimepointChart(rosRows);

// Show all DPI timepoints while respecting worksheet,
// treatment, and genotype filters.
const timepointRows = rosRows.filter(r =>
    (byId("rosSheetFilter").value === "all" ||
        r.sourceSheet === byId("rosSheetFilter").value) &&
    (byId("rosTreatmentFilter").value === "all" ||
        r.treatment === byId("rosTreatmentFilter").value) &&
    (byId("rosGenotypeFilter").value === "all" ||
        r.genotype === byId("rosGenotypeFilter").value)
);

renderTimepointChart(timepointRows);

aucChart = renderMetricChart("rosAucChart", aucChart, selectedResults, "AUC_signal_min", "AUC");
        peakChart = renderMetricChart("rosPeakChart", peakChart, selectedResults, "Peak_signal", "peak signal");
        timePeakChart = renderMetricChart("rosTimePeakChart", timePeakChart, selectedResults, "Time_to_peak_min", "time to peak (min)");
        renderTable(selectedResults);
        byId("rosFilterStatus").textContent = `${filteredRows.length.toLocaleString()} measurements from ${selectedResults.length} biological samples across ${summary.length} treatment × genotype groups.`;
        byId("rosExportCsv").disabled = selectedResults.length === 0;
        byId("rosExportSummary").disabled = summary.length === 0;
        byId("rosExportCsv").onclick = () => downloadCsv("ROS_replicate_level_results.csv", selectedResults);
        byId("rosExportSummary").onclick = () => downloadCsv("ROS_group_summary.csv", summary);
    }
function updateDpiSlotStatus(dpi, filename = null, rowCount = 0) {
    const dpiNumber = dpi.split(" ")[0];
    const status = byId(`rosSlotStatus${dpiNumber}`);
    const removeButton = document.querySelector(
        `[data-remove-dpi="${dpi}"]`
    );

    if (filename) {
        status.textContent =
            `${filename} · ${rowCount.toLocaleString()} measurements`;
        removeButton.disabled = false;
    } else {
        status.textContent = "No dataset uploaded.";
        removeButton.disabled = true;
    }
}

function rebuildCombinedDataset() {
    rosRows = DPI_POINTS.flatMap(dpi =>
        savedDpiDatasets[dpi]?.rows || []
    );

    filteredRows = [];
    replicateResults = buildReplicateResults(rosRows);
    groupSummary = summarizeGroups(replicateResults);

    setSelectOptions(
        "rosSheetFilter",
        [...new Set(rosRows.map(r => r.sourceSheet))].sort(),
        "worksheets"
    );

    setSelectOptions(
        "rosTreatmentFilter",
        [...new Set(rosRows.map(r => r.treatment))].sort(),
        "treatments"
    );

    setSelectOptions(
        "rosGenotypeFilter",
        [...new Set(rosRows.map(r => r.genotype))].sort(),
        "genotypes"
    );

    // Keep the four timepoint choices available even if a slot is empty.
    const dpiSelect = byId("rosTimepointFilter");
    dpiSelect.innerHTML =
        '<option value="all">All timepoints</option>' +
        DPI_POINTS.map(dpi =>
            `<option value="${dpi}">${dpi}</option>`
        ).join("");

    const uploadedDpis = DPI_POINTS.filter(
        dpi => savedDpiDatasets[dpi]
    );

    const totalMeasurements = rosRows.length;
    const totalSamples = replicateResults.length;

    byId("rosDatasetMeta").innerHTML = `
        <div>
            <strong>${totalMeasurements.toLocaleString()}</strong>
            <span>Measurements</span>
        </div>
        <div>
            <strong>${totalSamples.toLocaleString()}</strong>
            <span>Biological samples</span>
        </div>
        <div>
            <strong>${groupSummary.length.toLocaleString()}</strong>
            <span>Worksheet × treatment × genotype groups</span>
        </div>
    `;

    if (!rosRows.length) {
        byId("rosFilterStatus").textContent =
            "Upload one or more DPI datasets to begin.";

        byId("rosResultsBody").innerHTML =
            '<tr><td colspan="9" class="ros-empty">No ROS datasets are currently loaded.</td></tr>';

        byId("rosExportCsv").disabled = true;
        byId("rosExportSummary").disabled = true;

        setStatus("No ROS datasets are currently loaded.");
        return;
    }

    setStatus(
        `${uploadedDpis.length} of 4 DPI datasets loaded: ` +
        `${totalMeasurements.toLocaleString()} total measurements.`
    );

    byId("rosFilterStatus").textContent =
        "Datasets combined. Choose your filters and click Apply Filters.";

    updateDashboard();
}

async function handleDpiUpload(file, dpi) {
    if (!file) return;

    setStatus(`Reading ${dpi} dataset: ${file.name} ...`);

    try {
        const rows = await parseWorkbook(file, dpi);

        // Save only after the file has been parsed and validated.
        const dataset = {
            dpi,
            filename: file.name,
            uploadedAt: new Date().toISOString(),
            rows
        };

        await saveDpiDataset(dataset);

        savedDpiDatasets[dpi] = dataset;

        updateDpiSlotStatus(dpi, file.name, rows.length);
        rebuildCombinedDataset();

        setStatus(
            `${dpi} dataset saved successfully. ` +
            `${rows.length.toLocaleString()} measurements loaded.`
        );

    } catch (error) {
        console.error(error);

        setStatus(
            `Could not load ${dpi}: ${error.message || "Unknown error."}`,
            true
        );
    }
}

async function initializeDpiDatasets() {
    try {
        const storedDatasets = await getAllDpiDatasets();

        savedDpiDatasets = {};

        storedDatasets.forEach(dataset => {
            if (DPI_POINTS.includes(dataset.dpi)) {
                savedDpiDatasets[dataset.dpi] = dataset;

                updateDpiSlotStatus(
                    dataset.dpi,
                    dataset.filename,
                    dataset.rows.length
                );
            }
        });

        rebuildCombinedDataset();

    } catch (error) {
        console.error(error);
        setStatus(
            "Browser storage could not be opened. Check that IndexedDB is enabled.",
            true
        );
    }
}

// Each upload input belongs to exactly one DPI slot.
Object.entries(fileInputs).forEach(([dpi, input]) => {
    input.addEventListener("change", async event => {
        const file = event.target.files?.[0];

        if (file) {
            await handleDpiUpload(file, dpi);
        }

        // Allow selecting the same file again if needed.
        event.target.value = "";
    });
});

// Remove only the selected DPI dataset.
document.querySelectorAll("[data-remove-dpi]").forEach(button => {
    button.addEventListener("click", async () => {
        const dpi = button.dataset.removeDpi;

        if (!confirm(`Remove the saved ${dpi} dataset?`)) return;

        try {
            await removeDpiDataset(dpi);
            delete savedDpiDatasets[dpi];

            updateDpiSlotStatus(dpi);
            rebuildCombinedDataset();

            setStatus(`${dpi} dataset removed.`);
        } catch (error) {
            console.error(error);
            setStatus(`Could not remove ${dpi} dataset.`, true);
        }
    });
});

// Existing analysis filters remain in place.
byId("rosApplyFilters").addEventListener("click", updateDashboard);

byId("rosResetFilters").addEventListener("click", () => {
    [
        "rosSheetFilter",
        "rosTreatmentFilter",
        "rosGenotypeFilter",
        "rosTimepointFilter"
    ].forEach(id => {
        byId(id).value = "all";
    });

    updateDashboard();
});


byId("rosResetFilters").addEventListener("click", () => {
    [
        "rosSheetFilter",
        "rosTreatmentFilter",
        "rosGenotypeFilter",
        "rosTimepointFilter"
    ].forEach(id => {
        byId(id).value = "all";
    });

    updateDashboard();
});


// ============================================================
// ROS FIGURE DOWNLOAD — PNG EXPORT
// ============================================================

// ============================================================
// ROS FIGURE DOWNLOAD — PNG EXPORT
// ============================================================

function downloadRosFigure(chart, filename) {

    if (!chart) {
        alert("Please load a ROS dataset and generate the figure first.");
        return;
    }

    try {
        // Get the original chart canvas
        const originalCanvas = chart.canvas;

        // Create a temporary canvas for export
        const exportCanvas = document.createElement("canvas");

        exportCanvas.width = originalCanvas.width;
        exportCanvas.height = originalCanvas.height;

        const ctx = exportCanvas.getContext("2d");

        // Apply solid white background
        ctx.fillStyle = "#000000";
        ctx.fillRect(
            0,
            0,
            exportCanvas.width,
            exportCanvas.height
        );

        // Draw the original chart over the white background
        ctx.drawImage(originalCanvas, 0, 0);

        // Export as PNG
        const imageURL = exportCanvas.toDataURL("image/png");

        const downloadLink = document.createElement("a");

        downloadLink.href = imageURL;
        downloadLink.download = filename;

        document.body.appendChild(downloadLink);
        downloadLink.click();
        downloadLink.remove();

    } catch (error) {
        console.error("ROS figure download failed:", error);
        alert("Unable to download this figure. Please try again.");
    }
}


// ROS KINETICS DOWNLOAD
byId("downloadRosKinetics").addEventListener("click", () => {
    downloadRosFigure(
        kineticsChart,
        "ROS_Kinetics.png"
    );
});


// INTEGRATED ROS RESPONSE (AUC) DOWNLOAD
byId("downloadRosAuc").addEventListener("click", () => {
    downloadRosFigure(
        aucChart,
        "ROS_Integrated_Response_AUC.png"
    );
});


// PEAK ROS SIGNAL DOWNLOAD
byId("downloadRosPeak").addEventListener("click", () => {
    downloadRosFigure(
        peakChart,
        "ROS_Peak_Signal.png"
    );
});


// TIME TO PEAK DOWNLOAD
byId("downloadRosTimePeak").addEventListener("click", () => {
    downloadRosFigure(
        timePeakChart,
        "ROS_Time_to_Peak.png"
    );
});


// Restore saved datasets when AgroCode opens.
initializeDpiDatasets();
})();


/* ROS workspace page navigation: opens as a separate top-level page. */
(function wireROSPageNavigation() {
    const rosLink = document.getElementById("rosNavLink");
    const rosPage = document.getElementById("ros-analysis");
    if (!rosLink || !rosPage) return;

    const navLinks = Array.from(document.querySelectorAll(".navbar nav a"));
    function showROSPage(event) {
        if (event) event.preventDefault();
        document.body.classList.add("ros-page-active");
        rosPage.hidden = false;
        document.querySelectorAll(".navbar nav a").forEach(a => a.classList.remove("active"));
        rosLink.classList.add("active");
        window.scrollTo({ top: 0, behavior: "smooth" });
    }
    function showRegularPage() {
        document.body.classList.remove("ros-page-active");
        rosPage.hidden = true;
        navLinks.forEach(a => a.classList.remove("active"));
    }
    rosLink.addEventListener("click", showROSPage);
    navLinks.filter(a => a !== rosLink).forEach(a => a.addEventListener("click", showRegularPage));
})();

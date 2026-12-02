/** Interface strings. Text in {braces} is filled in at run time. */
export const ui = {
  'app.title': 'Probability Distributions',
  'app.language': 'Language',
  'menu.toggle': 'Toggle navigation menu',
  'theme.toLight': 'Switch to light theme',
  'theme.toDark': 'Switch to dark theme',

  'nav.label': 'Distributions',
  'nav.search': 'Search distributions',
  'nav.home': 'Overview',
  'nav.noResults': 'No distribution matches.',
  'nav.tools': 'Tools',
  'nav.relationships': 'Relationship map',
  'nav.clt': 'Central limit theorem',

  'group.discrete': 'Discrete',
  'group.continuous': 'Continuous',
  'group.bivariate': 'Two-dimensional',

  'home.eyebrow': '{n} distributions, fully interactive',
  'home.title': 'A visual guide to probability distributions',
  'home.lead':
    'Move a slider and watch the distribution respond. Each page pairs an interactive figure with a short introduction, the formulas, and the key attributes and properties.',
  'home.feature1.title': 'Adjust the parameters',
  'home.feature1.body':
    'Every parameter has a slider. The density, the cumulative curve and all summary values update as you drag.',
  'home.feature2.title': 'Compute probabilities',
  'home.feature2.body':
    'Drag two handles across the chart to shade an interval and read off its probability, or look up a quantile.',
  'home.feature3.title': 'Draw random samples',
  'home.feature3.body':
    'Overlay a histogram of simulated values and see how closely a sample follows the theoretical curve.',
  'home.feature4.title': 'Compare shapes',
  'home.feature4.body':
    'Pin up to three parameter settings on the same chart and compare them with the current one.',
  'home.group.discrete':
    'Distributions of counts: the variable takes separate values, each with its own probability.',
  'home.group.continuous':
    'Distributions of measurements: the variable can take any value in an interval, and probability is area under a density curve.',
  'home.group.bivariate':
    'Joint distributions of two variables, shown as a heat map with the marginal distribution of each variable alongside.',

  'page.view': 'Function shown',
  'page.pdf': 'PDF',
  'page.pmf': 'PMF',
  'page.cdf': 'CDF',
  'page.parameters': 'Parameters',
  'page.pin': 'Pin curve',
  'page.reset': 'Reset',
  'page.current': 'Current',
  'page.restore': 'Load these parameters',
  'page.unpin': 'Remove pinned curve',
  'page.pinHint':
    'Hover over the chart to read values. Pin the curve, then change a parameter to compare the two shapes.',

  'calc.title': 'Probability calculator',
  'calc.show': 'Show on chart',
  'calc.event': 'Event',
  'calc.type.between': 'Between a and b',
  'calc.type.left': 'At most b',
  'calc.type.right': 'At least a',
  'calc.type.outside': 'Outside a to b',
  'calc.hint': 'Drag the handles a and b on the chart, or type the bounds here.',
  'calc.quantileLevel': 'Probability p',
  'calc.quantileInvalid': 'Enter p between 0 and 1.',
  'calc.quantileHint': 'Quantile lookup: the value below which a fraction p of the distribution lies.',

  'sample.title': 'Random sampling',
  'sample.size': 'Sample size',
  'sample.draw': 'Draw sample',
  'sample.redraw': 'Draw again',
  'sample.clear': 'Clear',
  'sample.theory': 'Theory',
  'sample.observed': 'Sample',
  'sample.legend': 'Sample (n = {n})',
  'sample.hint':
    'The sample is drawn from the current parameters and redrawn as you move the sliders. Small samples wander; large ones settle onto the curve.',

  'formulas.title': 'Formulation',
  'formulas.notation': 'Notation',
  'formulas.parameters': 'Parameters',
  'formulas.support': 'Support',
  'formulas.pdf': 'Probability density function',
  'formulas.pmf': 'Probability mass function',
  'formulas.cdf': 'Cumulative distribution function',
  'formulas.jointPdf': 'Joint density',
  'formulas.jointPmf': 'Joint probability mass function',
  'formulas.marginals': 'Marginal distributions',
  'formulas.conditional': 'Conditional distribution',
  'formulas.covariance': 'Covariance',

  'attrs.title': 'Attributes',
  'attrs.attribute': 'Attribute',
  'attrs.formula': 'Formula',
  'attrs.value': 'Current value',
  'attrs.mean': 'Mean',
  'attrs.variance': 'Variance',
  'attrs.sd': 'Standard deviation',
  'attrs.skewness': 'Skewness',
  'attrs.kurtosis': 'Excess kurtosis',
  'attrs.median': 'Median',
  'attrs.mode': 'Mode',
  'attrs.entropy': 'Entropy (nats)',
  'attrs.mgf': 'Moment generating function',
  'attrs.undefined': 'undefined',
  'attrs.note':
    'Current values follow the sliders above. The median and the entropy are computed numerically when no closed form exists.',

  'table.title': 'Show a table of values',
  'props.title': 'Key properties',
  'examples.title': 'Where it appears',

  'related.title': 'Related distributions',
  'related.viewMap': 'See it on the relationship map',
  'related.to': 'leads to',
  'related.from': 'arises from',

  'biv.density': 'density',
  'biv.probability': 'probability',
  'biv.marginalOf': 'marginal of {name}',
  'biv.marginals': 'Marginal distributions',
  'biv.hint':
    'Colour shows the joint density and the lines are contours of equal density. The curves along the top and right edges are the marginal distributions.',
  'biv.hintDiscrete':
    'Each cell is one possible pair of counts; a darker cell is more probable. The bars along the top and right edges are the marginal distributions.',
  'biv.conditionalTitle': 'Conditional slice',
  'biv.conditionalHint':
    'Fix the first variable at a value and see how the second is distributed given that value. Compare it with the marginal: when the two differ, the variables are dependent.',
  'biv.sampleHint':
    'Each dot is one simulated pair. The cloud of dots should match the shaded density.',
  'biv.momentsTitle': 'Means, variances and covariance',

  'map.lead':
    'Distributions are connected by limits, special cases and transformations. Select a distribution to see how it relates to the others.',
  'map.arrowNote': 'An arrow points from a distribution to one that can be derived from it.',
  'map.open': 'Open its page',
  'map.allTitle': 'All relationships',
  'map.hint': 'Select a distribution on the map to show only its connections.',

  'clt.summary':
    'Average enough independent draws from almost any distribution and the average is approximately normal. Try it and watch the bell curve emerge.',
  'clt.intro':
    'Take $n$ independent draws from a distribution with mean $\\mu$ and finite variance $\\sigma^2$, and compute their average $\\bar{X}_n$. Repeat this many times. The central limit theorem says that the histogram of those averages approaches a normal curve centred at $\\mu$ with standard deviation $\\sigma/\\sqrt{n}$, whatever the shape of the original distribution.',
  'clt.setup': 'Experiment',
  'clt.source': 'Draw from',
  'clt.sampleSize': 'draws averaged in each sample',
  'clt.add': 'Add {count}',
  'clt.compare': 'Sample means',
  'clt.meanOfMeans': 'Mean',
  'clt.sdOfMeans': 'Standard deviation',
  'clt.compareHint': 'Theory: mean $\\mu$ and standard deviation $\\sigma/\\sqrt{n}$.',
  'clt.sourceTitle': 'Source distribution',
  'clt.legendMeans': 'Sample means ({count})',
  'clt.legendNormal': 'Normal approximation',
  'clt.legendCauchy': 'Exact distribution of the mean',
  'clt.chartLabel': 'Histogram of sample means with the theoretical density',
  'clt.axis': 'sample mean',
  'clt.meansInBin': 'sample means',
  'clt.theoryDensity': 'theoretical density',
  'clt.empty': 'Add sample means to build the histogram. Start with n = 1, then increase n.',
  'clt.zoomNote':
    'The horizontal axis is rescaled to about 4.5 standard errors on each side, so it narrows as n grows.',
  'clt.note.uniform': 'Symmetric and bounded: the normal shape appears by about $n = 5$.',
  'clt.note.exponential': 'Strongly skewed: the averages stay visibly skewed until $n$ is around 30.',
  'clt.note.bernoulli':
    'Only two outcomes, and unbalanced: the averages are discrete and skewed for small $n$.',
  'clt.note.beta': 'U-shaped, with most mass at the two ends: the averages still become bell-shaped.',
  'clt.note.poisson': 'A discrete count distribution with a long right tail.',
  'clt.note.lognormal': 'Heavy right tail: convergence is slow, so try large $n$.',
  'clt.note.cauchy':
    'A counter-example. The Cauchy distribution has no mean or variance, so the theorem does not apply: the average of $n$ draws is exactly as spread out as a single draw.',
} as const;

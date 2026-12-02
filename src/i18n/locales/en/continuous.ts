import type { DistributionContent } from '../../types';

/** Inline mathematics goes between dollar signs. Avoid a dollar sign followed by "{". */
const r = String.raw;

export const continuous: Record<string, DistributionContent> = {
  uniform: {
    name: 'Uniform',
    summary: 'Every value between $a$ and $b$ is equally likely.',
    intro: [
      r`The continuous uniform distribution spreads probability evenly over the interval from $a$ to $b$. The density is flat, so the probability of landing in any sub-interval depends only on its length.`,
      r`It expresses complete ignorance about where in an interval a value lies, and it is the raw material of simulation: random number generators produce uniform values, which are then transformed into other distributions.`,
    ],
    params: { a: 'lower bound', b: 'upper bound' },
    examples: [
      'The position of the minute hand at a randomly chosen moment.',
      'The rounding error when a measurement is rounded to the nearest unit.',
      'The output of a random number generator on $[0, 1]$.',
      'A non-informative prior for a bounded parameter.',
    ],
    properties: [
      r`$P(c \le X \le d) = \dfrac{d-c}{b-a}$ for any $a \le c \le d \le b$: probability is proportional to length.`,
      r`Among all distributions on $[a, b]$ it has the largest entropy.`,
      r`Probability integral transform: if $X$ has a continuous CDF $F$, then $F(X) \sim \mathcal{U}(0, 1)$.`,
      r`Inverse transform sampling: if $U \sim \mathcal{U}(0, 1)$, then $F^{-1}(U)$ has CDF $F$.`,
      r`$\mathcal{U}(0, 1)$ is the same distribution as $\operatorname{Beta}(1, 1)$.`,
    ],
  },

  normal: {
    name: 'Normal',
    summary: 'The symmetric bell curve, centred at $\\mu$ with spread $\\sigma$.',
    intro: [
      r`The normal (or Gaussian) distribution is the familiar bell-shaped curve. It is symmetric about its mean $\mu$, and its width is set by the standard deviation $\sigma$.`,
      r`It is the most important distribution in statistics because of the central limit theorem: the sum or average of many independent effects is approximately normal, whatever the distribution of each effect. This is why it describes so many measurements so well.`,
    ],
    params: { mu: 'mean (location of the peak)', sigma: 'standard deviation (spread)' },
    examples: [
      'Heights of adults of the same sex in a population.',
      'Random errors in repeated measurements of the same quantity.',
      'Averages of large samples, by the central limit theorem.',
      'The noise term in linear regression.',
    ],
    properties: [
      r`The 68–95–99.7 rule: about 68% of the probability lies within $1\sigma$ of the mean, 95% within $2\sigma$, and 99.7% within $3\sigma$.`,
      r`Standardising: if $X \sim \mathcal{N}(\mu, \sigma^2)$, then $Z = \dfrac{X-\mu}{\sigma} \sim \mathcal{N}(0, 1)$.`,
      r`A linear function of a normal variable is normal: $aX + b \sim \mathcal{N}(a\mu + b,\ a^2\sigma^2)$.`,
      r`Sums of independent normal variables are normal; the means add and the variances add.`,
      r`Among all distributions with a given mean and variance it has the largest entropy.`,
      r`The density has inflection points at $\mu \pm \sigma$.`,
    ],
  },

  lognormal: {
    name: 'Log-normal',
    summary: 'A positive variable whose logarithm is normally distributed.',
    intro: [
      r`A variable $X$ is log-normal if $\ln X$ is normal with mean $\mu$ and standard deviation $\sigma$. It takes only positive values and has a long tail to the right.`,
      r`Where the normal distribution arises from adding many small independent effects, the log-normal arises from multiplying them. It suits quantities that grow by percentages rather than by fixed amounts.`,
    ],
    params: {
      mu: r`mean of $\ln X$`,
      sigma: r`standard deviation of $\ln X$`,
    },
    examples: [
      'Incomes and the sizes of cities or companies.',
      'Stock prices in the Black–Scholes model.',
      'Concentrations of pollutants or of substances in blood.',
      'Sizes of particles produced by grinding.',
    ],
    properties: [
      r`$\mu$ and $\sigma$ describe $\ln X$, not $X$: the mean of $X$ is $e^{\mu+\sigma^2/2}$, while $e^{\mu}$ is its median.`,
      r`The mean is always larger than the median, which is larger than the mode: the distribution is skewed to the right.`,
      r`Products and positive powers of independent log-normal variables are log-normal.`,
      r`All moments are finite, yet the moment generating function does not exist, and the distribution is not determined by its moments.`,
    ],
  },

  exponential: {
    name: 'Exponential',
    summary: 'The waiting time until the next event when events occur at a constant rate $\\lambda$.',
    intro: [
      r`If events occur independently at a constant average rate $\lambda$ per unit of time, the time you wait for the next one follows an exponential distribution. Short waits are the most likely, and the density decays steadily.`,
      r`Its defining feature is that it has no memory: however long you have already waited, the distribution of the remaining wait is the same as at the start.`,
    ],
    params: { lambda: 'rate: expected number of events per unit of time' },
    examples: [
      'The time until the next customer arrives.',
      'The lifetime of a component that fails at random rather than by wearing out.',
      'The time until a radioactive atom decays.',
      'The distance between successive mutations along a strand of DNA.',
    ],
    properties: [
      r`Memoryless: $P(X > s + t \mid X > s) = P(X > t)$. It is the only continuous distribution with this property.`,
      r`The hazard rate is constant and equal to $\lambda$.`,
      r`The mean and the standard deviation are both $1/\lambda$.`,
      r`The minimum of independent exponential variables with rates $\lambda_1, \dots, \lambda_n$ is exponential with rate $\lambda_1 + \dots + \lambda_n$.`,
      r`The sum of $n$ independent $\operatorname{Exp}(\lambda)$ variables is $\operatorname{Gamma}(n, \lambda)$.`,
    ],
  },

  gamma: {
    name: 'Gamma',
    summary: 'A flexible family for positive, right-skewed quantities, such as the waiting time for several events.',
    intro: [
      r`The gamma distribution generalises the exponential. When the shape $\alpha$ is a whole number, it is the waiting time until the $\alpha$-th event in a process where events occur at rate $\beta$.`,
      r`With two parameters it can take many forms: a spike at zero for $\alpha < 1$, the exponential for $\alpha = 1$, and a hump that becomes more symmetric as $\alpha$ increases.`,
    ],
    params: {
      alpha: 'shape: controls the form of the curve',
      beta: 'rate: larger values compress the curve towards zero',
    },
    examples: [
      'The total time needed to serve several customers.',
      'Amounts of rainfall accumulated over a period.',
      'The sizes of insurance claims.',
      'The conjugate prior for the rate of a Poisson or exponential distribution.',
    ],
    properties: [
      r`$\operatorname{Gamma}(1, \beta)$ is $\operatorname{Exp}(\beta)$, and $\operatorname{Gamma}(k/2, 1/2)$ is $\chi^2(k)$.`,
      r`If $X \sim \operatorname{Gamma}(\alpha_1, \beta)$ and $Y \sim \operatorname{Gamma}(\alpha_2, \beta)$ are independent, then $X + Y \sim \operatorname{Gamma}(\alpha_1 + \alpha_2, \beta)$.`,
      r`Scaling: $cX \sim \operatorname{Gamma}(\alpha, \beta/c)$ for $c > 0$.`,
      r`The skewness $2/\sqrt{\alpha}$ shrinks as $\alpha$ grows, and the distribution approaches a normal one.`,
      r`It is often written with a scale parameter $\theta = 1/\beta$ instead of a rate.`,
    ],
  },

  beta: {
    name: 'Beta',
    summary: 'A flexible family on the interval from 0 to 1, used for proportions and probabilities.',
    intro: [
      r`The beta distribution lives on the interval from 0 to 1, which makes it the natural model for an unknown proportion or probability. Its two shape parameters pull the density towards 1 ($\alpha$) and towards 0 ($\beta$).`,
      r`It can be flat, bell-shaped, skewed either way, J-shaped or U-shaped. Try setting both parameters below 1, or equal to 1, to see the range.`,
    ],
    params: {
      alpha: 'first shape parameter: larger values favour values near 1',
      beta: 'second shape parameter: larger values favour values near 0',
    },
    examples: [
      'The uncertainty about a success probability after observing some trials.',
      'The proportion of a project completed at a given time (PERT).',
      'Allele frequencies in population genetics.',
      'The $k$-th smallest of $n$ uniform random numbers.',
    ],
    properties: [
      r`Conjugate prior: with a $\operatorname{Beta}(\alpha, \beta)$ prior on a success probability, observing $s$ successes and $f$ failures gives a $\operatorname{Beta}(\alpha + s,\ \beta + f)$ posterior.`,
      r`$\operatorname{Beta}(1, 1)$ is the uniform distribution on $[0, 1]$.`,
      r`Symmetry: if $X \sim \operatorname{Beta}(\alpha, \beta)$, then $1 - X \sim \operatorname{Beta}(\beta, \alpha)$.`,
      r`If $X \sim \operatorname{Gamma}(\alpha, \theta)$ and $Y \sim \operatorname{Gamma}(\beta, \theta)$ are independent, then $\dfrac{X}{X+Y} \sim \operatorname{Beta}(\alpha, \beta)$.`,
      r`The larger $\alpha + \beta$ is, the more concentrated the distribution is around its mean.`,
    ],
  },

  'chi-square': {
    name: 'Chi-square',
    summary: 'The sum of the squares of $k$ independent standard normal variables.',
    intro: [
      r`Take $k$ independent standard normal variables, square each, and add them up. The result has a chi-square distribution with $k$ degrees of freedom.`,
      r`It is rarely used to model data directly. Its importance lies in inference: sample variances, goodness-of-fit statistics and likelihood-ratio statistics all follow chi-square distributions, exactly or approximately.`,
    ],
    params: { k: 'degrees of freedom' },
    examples: [
      "Pearson's chi-square test of goodness of fit and of independence.",
      'Confidence intervals for the variance of a normal population.',
      'Likelihood-ratio tests, by Wilks’ theorem.',
      'The squared length of a vector of independent standard normal errors.',
    ],
    properties: [
      r`It is the special case $\operatorname{Gamma}(k/2,\ 1/2)$ of the gamma distribution.`,
      r`Independent chi-square variables add: $\chi^2(k_1) + \chi^2(k_2) = \chi^2(k_1 + k_2)$.`,
      r`For a sample of size $n$ from a normal population, $\dfrac{(n-1)S^2}{\sigma^2} \sim \chi^2(n-1)$.`,
      r`The mean equals the degrees of freedom and the variance is twice that.`,
      r`As $k$ grows it becomes more symmetric and approaches $\mathcal{N}(k, 2k)$.`,
    ],
  },

  'student-t': {
    name: "Student's t",
    summary: 'A bell curve with heavier tails than the normal, governed by its degrees of freedom $\\nu$.',
    intro: [
      r`Student's t distribution looks like a standard normal curve with a lower peak and thicker tails. The fewer the degrees of freedom $\nu$, the heavier the tails.`,
      r`It appears when a normal mean is standardised using an estimated rather than a known standard deviation. The extra uncertainty in that estimate is what fattens the tails, and it fades as the sample grows.`,
    ],
    params: { nu: 'degrees of freedom: smaller values give heavier tails' },
    examples: [
      'The t-test for a mean or for the difference between two means.',
      'Confidence intervals for a mean when the variance is unknown.',
      'Tests of regression coefficients.',
      'A robust alternative to the normal distribution for data with outliers.',
    ],
    properties: [
      r`If $Z \sim \mathcal{N}(0, 1)$ and $V \sim \chi^2(\nu)$ are independent, then $\dfrac{Z}{\sqrt{V/\nu}} \sim t_{\nu}$.`,
      r`For a normal sample, $\dfrac{\bar{X}-\mu}{S/\sqrt{n}} \sim t_{n-1}$.`,
      r`Only moments of order less than $\nu$ exist: the mean needs $\nu > 1$ and the variance needs $\nu > 2$.`,
      r`With $\nu = 1$ it is the standard Cauchy distribution.`,
      r`As $\nu \to \infty$ it converges to the standard normal distribution; by $\nu = 30$ the two are already close.`,
    ],
  },

  f: {
    name: 'F',
    summary: 'The ratio of two independent chi-square variables, each divided by its degrees of freedom.',
    intro: [
      r`The F distribution describes the ratio of two independent estimates of variance. Formally, it is the ratio of two independent chi-square variables, each divided by its degrees of freedom.`,
      r`If the two underlying variances are equal, the ratio should be near 1. Large values are evidence that the variance in the numerator is the bigger one, which is the logic behind the analysis of variance.`,
    ],
    params: {
      d1: 'degrees of freedom of the numerator',
      d2: 'degrees of freedom of the denominator',
    },
    examples: [
      'Analysis of variance (ANOVA): comparing the means of several groups.',
      'The overall test of significance of a regression model.',
      'Comparing two nested regression models.',
      'Testing whether two normal populations have the same variance.',
    ],
    properties: [
      r`If $U_1 \sim \chi^2(d_1)$ and $U_2 \sim \chi^2(d_2)$ are independent, then $\dfrac{U_1/d_1}{U_2/d_2} \sim F(d_1, d_2)$.`,
      r`Reciprocal: if $X \sim F(d_1, d_2)$, then $1/X \sim F(d_2, d_1)$.`,
      r`If $T \sim t_{\nu}$, then $T^2 \sim F(1, \nu)$.`,
      r`The mean $\dfrac{d_2}{d_2-2}$ depends only on $d_2$ and is close to 1 when $d_2$ is large.`,
      r`As $d_2 \to \infty$, $d_1 X$ converges to a $\chi^2(d_1)$ variable.`,
    ],
  },

  weibull: {
    name: 'Weibull',
    summary: 'A lifetime distribution whose failure rate can fall, stay constant, or rise over time.',
    intro: [
      r`The Weibull distribution is the workhorse of reliability engineering and survival analysis. Its scale $\lambda$ stretches the time axis, and its shape $k$ determines how the risk of failure changes with age.`,
      r`With $k < 1$ the failure rate decreases over time (early failures), with $k = 1$ it is constant (the exponential distribution), and with $k > 1$ it increases (wearing out).`,
    ],
    params: {
      lambda: 'scale: the characteristic lifetime',
      k: 'shape: how the failure rate changes with time',
    },
    examples: [
      'Lifetimes of mechanical components such as bearings.',
      'Wind speeds at a site, used to assess wind power.',
      'The breaking strength of brittle materials.',
      'Survival times in medical studies.',
    ],
    properties: [
      r`The hazard rate is $h(x) = \dfrac{k}{\lambda}\left(\dfrac{x}{\lambda}\right)^{k-1}$: decreasing for $k < 1$, constant for $k = 1$, increasing for $k > 1$.`,
      r`About 63.2% of the probability lies below $\lambda$, whatever the shape: $F(\lambda) = 1 - e^{-1}$.`,
      r`$k = 1$ gives $\operatorname{Exp}(1/\lambda)$ and $k = 2$ gives a Rayleigh distribution.`,
      r`If $X \sim \operatorname{Weibull}(\lambda, k)$, then $(X/\lambda)^k \sim \operatorname{Exp}(1)$.`,
      r`It is one of the three possible limiting distributions for the minimum of many independent variables.`,
    ],
  },

  cauchy: {
    name: 'Cauchy',
    summary: 'A bell-shaped curve with tails so heavy that it has no mean and no variance.',
    intro: [
      r`At first glance the Cauchy distribution resembles the normal: symmetric, with a single peak at $x_0$. But its tails fall off so slowly that extreme values are common, and the integrals that would define its mean and variance do not converge.`,
      r`It is the standard counter-example in probability. The law of large numbers and the central limit theorem both fail for it: the average of many Cauchy observations is no more precise than a single one.`,
    ],
    params: {
      x0: 'location: the peak and the median',
      gamma: 'scale: half the width of the peak at half its height',
    },
    examples: [
      'The ratio of two independent standard normal variables.',
      'The point where a ray from a source, sent in a uniformly random direction, hits a straight wall.',
      'The shape of spectral lines in physics, where it is called the Lorentzian.',
      'A heavy-tailed prior in Bayesian statistics.',
    ],
    properties: [
      r`The mean, variance and all higher moments are undefined; the median and mode are both $x_0$.`,
      r`Stable: the average of $n$ independent $\operatorname{Cauchy}(x_0, \gamma)$ variables is again $\operatorname{Cauchy}(x_0, \gamma)$.`,
      r`The standard Cauchy distribution is Student's t with one degree of freedom.`,
      r`If $U \sim \mathcal{U}(0, 1)$, then $x_0 + \gamma\tan\!\left(\pi(U - \tfrac12)\right)$ is Cauchy.`,
      r`The interquartile range is $2\gamma$, which is why $\gamma$ serves as the measure of spread.`,
    ],
  },

  laplace: {
    name: 'Laplace',
    summary: 'Two exponential distributions placed back to back, with a sharp peak at $\\mu$.',
    intro: [
      r`The Laplace, or double exponential, distribution is symmetric about $\mu$ like the normal, but its density falls away exponentially in $|x - \mu|$ rather than in $(x-\mu)^2$. The result is a sharp peak and heavier tails.`,
      r`It is the distribution of the difference between two independent exponential variables with the same rate.`,
    ],
    params: { mu: 'location: the peak', b: 'scale: larger values spread the distribution' },
    examples: [
      'The noise added to protect privacy in the Laplace mechanism of differential privacy.',
      'The prior that leads to lasso (L1) regularisation.',
      'Daily changes in financial prices, which have heavier tails than the normal.',
      'Errors when the median, rather than the mean, is the best estimate of the centre.',
    ],
    properties: [
      r`If $X_1, X_2 \sim \operatorname{Exp}(1/b)$ are independent, then $\mu + X_1 - X_2 \sim \operatorname{Laplace}(\mu, b)$.`,
      r`$|X - \mu|$ is exponential with mean $b$.`,
      r`The maximum-likelihood estimate of $\mu$ is the sample median, just as the sample mean is for the normal.`,
      r`Its excess kurtosis is $3$: more peaked and heavier-tailed than a normal distribution.`,
      r`It is a normal distribution whose variance is itself random and exponentially distributed.`,
    ],
  },

  pareto: {
    name: 'Pareto',
    summary: 'A power-law distribution: most values are small, and a few are very large.',
    intro: [
      r`The Pareto distribution starts at a minimum value $x_m$ and decays as a power of $x$ rather than exponentially, so very large values remain far more likely than under most other distributions.`,
      r`It was introduced to describe the distribution of wealth, and gives rise to the "80–20 rule": a small fraction of the population accounts for a large share of the total.`,
    ],
    params: {
      xm: 'scale: the smallest possible value',
      alpha: 'shape (tail index): smaller values give a heavier tail',
    },
    examples: [
      'The distribution of wealth and of high incomes.',
      'The populations of cities and the sizes of companies.',
      'The sizes of files transferred over the internet.',
      'Losses from large insurance claims and natural disasters.',
    ],
    properties: [
      r`Power-law tail: $P(X > x) = (x_m/x)^{\alpha}$, a straight line on a log–log plot.`,
      r`The $n$-th moment exists only if $\alpha > n$: the mean needs $\alpha > 1$ and the variance needs $\alpha > 2$.`,
      r`Scale invariance: given $X > c$, the ratio $X/c$ is again $\operatorname{Pareto}(1, \alpha)$.`,
      r`$\ln(X/x_m) \sim \operatorname{Exp}(\alpha)$.`,
      r`The 80–20 rule corresponds to $\alpha = \log_4 5 \approx 1.16$.`,
    ],
  },

  logistic: {
    name: 'Logistic',
    summary: 'A symmetric bell curve whose cumulative distribution function is the logistic (sigmoid) curve.',
    intro: [
      r`The logistic distribution is symmetric and bell-shaped like the normal, with somewhat heavier tails. What sets it apart is its cumulative distribution function, the S-shaped logistic curve $1/(1+e^{-x})$, which has a simple closed form.`,
      r`That convenience is the reason it underlies logistic regression and appears throughout models of growth and of choice between alternatives.`,
    ],
    params: { mu: 'location: the centre', s: 'scale: larger values spread the distribution' },
    examples: [
      'The latent variable behind logistic regression.',
      'Models of population growth with a limiting capacity.',
      'The Elo rating system for chess and other games.',
      'Item response theory in educational testing.',
    ],
    properties: [
      r`The CDF is the logistic function, and the quantile function is the logit: $F^{-1}(p) = \mu + s\ln\dfrac{p}{1-p}$.`,
      r`The density can be written as $f(x) = \dfrac{1}{s}F(x)\left(1 - F(x)\right)$.`,
      r`If $U \sim \mathcal{U}(0, 1)$, then $\mu + s\ln\dfrac{U}{1-U}$ is logistic.`,
      r`Its excess kurtosis is $6/5$: heavier tails than the normal.`,
      r`The difference of two independent Gumbel variables is logistic.`,
    ],
  },

  rayleigh: {
    name: 'Rayleigh',
    summary: 'The length of a two-dimensional vector whose components are independent normal variables.',
    intro: [
      r`Take two independent normal variables with mean zero and the same standard deviation $\sigma$, and treat them as the coordinates of a point in the plane. The distance of that point from the origin follows a Rayleigh distribution.`,
      r`It therefore appears wherever a magnitude is formed from two perpendicular random components.`,
    ],
    params: { sigma: 'scale: the standard deviation of each component, and the mode' },
    examples: [
      'Wind speed, when the two horizontal components of the wind are independent and normal.',
      'The envelope of a radio signal that reaches the receiver by many paths (Rayleigh fading).',
      'The distance by which a shot misses the centre of a target.',
      'The heights of ocean waves.',
    ],
    properties: [
      r`If $X, Y \sim \mathcal{N}(0, \sigma^2)$ are independent, then $\sqrt{X^2 + Y^2} \sim \operatorname{Rayleigh}(\sigma)$.`,
      r`It is a Weibull distribution with shape $k = 2$ and scale $\lambda = \sigma\sqrt2$.`,
      r`$R^2/\sigma^2 \sim \chi^2(2)$, which is an exponential distribution with mean $2$.`,
      r`The skewness and excess kurtosis do not depend on $\sigma$: changing $\sigma$ only rescales the curve.`,
      r`If $U \sim \mathcal{U}(0, 1)$, then $\sigma\sqrt{-2\ln U}$ is Rayleigh, the idea behind the Box–Muller method.`,
    ],
  },
};

import type { DistributionContent } from '../../types';

/** Inline mathematics goes between dollar signs. Avoid a dollar sign followed by "{". */
const r = String.raw;

export const bivariate: Record<string, DistributionContent> = {
  'bivariate-normal': {
    name: 'Bivariate normal',
    summary: 'Two normal variables linked by a correlation $\\rho$; its contours are ellipses.',
    intro: [
      r`The bivariate normal distribution describes a pair of variables that are each normally distributed and that may be correlated. The joint density is a single hill whose contours of equal height are ellipses.`,
      r`The correlation $\rho$ controls the tilt and the narrowness of those ellipses. At $\rho = 0$ their axes are parallel to the coordinate axes and the two variables are independent; as $\rho$ approaches $\pm 1$ the hill collapses towards a line.`,
    ],
    params: {
      mu1: 'mean of $X$',
      mu2: 'mean of $Y$',
      sigma1: 'standard deviation of $X$',
      sigma2: 'standard deviation of $Y$',
      rho: 'correlation between $X$ and $Y$',
    },
    examples: [
      'Heights of parents and of their adult children.',
      'Scores of the same students on two related tests.',
      'Measurement errors in the two coordinates of a position.',
      'The returns on two assets in portfolio theory.',
    ],
    properties: [
      r`Each marginal distribution is normal, and so is every conditional distribution.`,
      r`The conditional mean of $Y$ given $X = x$ is a straight line in $x$: the regression line, with slope $\rho\,\sigma_Y/\sigma_X$.`,
      r`Knowing $X$ reduces the variance of $Y$ by the factor $1 - \rho^2$, whatever the value of $x$.`,
      r`For this distribution, zero correlation implies independence. That is not true of joint distributions in general.`,
      r`Every linear combination $aX + bY$ is normally distributed.`,
    ],
  },

  'bivariate-t': {
    name: 'Bivariate t',
    summary: 'A heavy-tailed counterpart of the bivariate normal, with Student t marginals.',
    intro: [
      r`The bivariate t distribution has the same elliptical contours as the bivariate normal, but its tails are heavier: points far from the centre, in both coordinates at once, are much more likely.`,
      r`It arises by dividing a bivariate normal pair by a common random scale. Sharing that scale is what ties the two variables together even when $\rho = 0$.`,
    ],
    params: {
      nu: 'degrees of freedom: smaller values give heavier tails',
      rho: 'correlation parameter of the scale matrix',
    },
    examples: [
      'Joint returns on financial assets, where extreme moves tend to happen together.',
      'Robust regression and robust estimation of correlation.',
      'The t copula used in risk management.',
    ],
    properties: [
      r`Each marginal is a Student t distribution with $\nu$ degrees of freedom.`,
      r`Uncorrelated does not mean independent: even at $\rho = 0$, a large value of $|X|$ makes a large value of $|Y|$ more likely.`,
      r`Construction: if $(Z_1, Z_2)$ is bivariate normal and $V \sim \chi^2(\nu)$ is independent of it, then $(Z_1, Z_2)/\sqrt{V/\nu}$ is bivariate t.`,
      r`The covariance matrix is $\dfrac{\nu}{\nu-2}$ times the scale matrix, and exists only for $\nu > 2$.`,
      r`As $\nu \to \infty$ it converges to the bivariate normal distribution.`,
    ],
  },

  dirichlet: {
    name: 'Dirichlet',
    summary: 'A distribution over proportions that sum to one; the multivariate version of the beta.',
    intro: [
      r`The Dirichlet distribution describes a set of proportions that are positive and add up to 1, such as the shares of three parties in an election. It extends the beta distribution from two components to several.`,
      r`With three components, the third is fixed by the other two, $x_3 = 1 - x_1 - x_2$, so the density can be drawn over the triangle where $x_1 + x_2 \le 1$. Each concentration parameter $\alpha_i$ pulls probability towards the corner where its own component equals 1.`,
    ],
    params: {
      a1: 'concentration of the first component',
      a2: 'concentration of the second component',
      a3: 'concentration of the third component (not plotted)',
    },
    examples: [
      'The prior for the probabilities of a categorical or multinomial distribution.',
      'The mixture of topics in a document, in latent Dirichlet allocation.',
      'The composition of a sample: for example the fractions of sand, silt and clay in soil.',
      'Market shares of competing products.',
    ],
    properties: [
      r`Conjugate prior: with a $\operatorname{Dir}(\boldsymbol\alpha)$ prior and observed counts $\mathbf{n}$, the posterior is $\operatorname{Dir}(\boldsymbol\alpha + \mathbf{n})$.`,
      r`Each component on its own is beta distributed: $X_i \sim \operatorname{Beta}(\alpha_i,\ \alpha_0 - \alpha_i)$.`,
      r`Any two components are negatively correlated, because a larger share for one leaves less for the others.`,
      r`$\operatorname{Dir}(1, 1, 1)$ is uniform over the triangle; values below 1 push the mass towards the corners and edges.`,
      r`If $G_i \sim \operatorname{Gamma}(\alpha_i, 1)$ are independent, then the vector of $G_i / \sum_j G_j$ is Dirichlet.`,
    ],
  },

  trinomial: {
    name: 'Trinomial',
    summary: 'Counts of three possible outcomes over $n$ independent trials; the multinomial with three categories.',
    intro: [
      r`Run $n$ independent trials, each ending in one of three outcomes with probabilities $p_1$, $p_2$ and $p_3 = 1 - p_1 - p_2$. The trinomial distribution gives the joint probability of the three counts.`,
      r`Because the counts must add up to $n$, two of them determine the third. The chart shows the first two, which is why only the cells with $k_1 + k_2 \le n$ can occur.`,
    ],
    params: {
      n: 'number of trials',
      p1: 'probability of the first outcome',
      p2: 'probability of the second outcome',
    },
    examples: [
      'Wins, draws and losses over a season of matches.',
      'Votes for three candidates in a sample of voters.',
      'The three genotypes AA, Aa and aa in a sample from a population.',
      'Answers of "yes", "no" and "undecided" in a survey.',
    ],
    properties: [
      r`Each count on its own is binomial: $X_i \sim \operatorname{Bin}(n, p_i)$.`,
      r`The counts are negatively correlated, with $\operatorname{Cov}(X_i, X_j) = -n p_i p_j$: more of one outcome leaves fewer trials for the others.`,
      r`Given $X_1 = k_1$, the second count is binomial over the remaining $n - k_1$ trials, with probability $\dfrac{p_2}{1-p_1}$.`,
      r`Merging two categories gives a binomial distribution.`,
      r`For large $n$ the joint distribution is approximately bivariate normal.`,
    ],
  },
};

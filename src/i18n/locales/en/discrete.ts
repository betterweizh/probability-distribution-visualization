import type { DistributionContent } from '../../types';

/** Inline mathematics goes between dollar signs. Avoid a dollar sign followed by "{". */
const r = String.raw;

export const discrete: Record<string, DistributionContent> = {
  bernoulli: {
    name: 'Bernoulli',
    summary: 'A single trial with two outcomes: success with probability $p$, failure otherwise.',
    intro: [
      r`The Bernoulli distribution describes one experiment that can end in only two ways. The outcome is coded as $1$ (success) with probability $p$ and $0$ (failure) with probability $1-p$.`,
      r`It is the simplest random variable there is, and the building block for many others: counting successes over several Bernoulli trials gives the binomial distribution, and waiting for the first success gives the geometric distribution.`,
    ],
    params: { p: 'probability of success' },
    examples: [
      'One toss of a coin, fair or biased.',
      'Whether a single manufactured item is defective.',
      'Whether one visitor to a web page clicks a button.',
      'The response variable in logistic regression.',
    ],
    properties: [
      r`The variance $p(1-p)$ is largest at $p = \tfrac12$, where the outcome is least predictable, and falls to zero as $p$ approaches $0$ or $1$.`,
      r`Because $X$ only takes the values 0 and 1, $X^k = X$ for every $k \ge 1$, so all raw moments equal $p$.`,
      r`The sum of $n$ independent $\operatorname{Bernoulli}(p)$ variables is $\operatorname{Bin}(n, p)$.`,
      r`Among all distributions on $\{0, 1\}$, the entropy is largest when $p = \tfrac12$, where it equals $\ln 2$.`,
    ],
  },

  binomial: {
    name: 'Binomial',
    summary: 'The number of successes in $n$ independent trials that each succeed with probability $p$.',
    intro: [
      r`Repeat the same yes-or-no experiment $n$ times, independently, with success probability $p$ each time. The binomial distribution gives the probability of seeing exactly $k$ successes.`,
      r`The factor $\binom{n}{k}$ counts the different orders in which $k$ successes can occur among $n$ trials; each particular order has probability $p^k(1-p)^{n-k}$.`,
    ],
    params: { n: 'number of trials', p: 'probability of success in each trial' },
    examples: [
      'The number of heads in 10 coin tosses.',
      'The number of defective items in a batch of fixed size.',
      'The number of patients, out of $n$ treated, who respond to a drug.',
      'The number of correct answers when guessing on a multiple-choice test.',
    ],
    properties: [
      r`It is the sum of $n$ independent $\operatorname{Bernoulli}(p)$ variables, which gives the mean $np$ and variance $np(1-p)$ directly.`,
      r`If $X \sim \operatorname{Bin}(n, p)$ and $Y \sim \operatorname{Bin}(m, p)$ are independent, then $X + Y \sim \operatorname{Bin}(n+m, p)$.`,
      r`It is symmetric when $p = \tfrac12$, skewed to the right when $p < \tfrac12$, and skewed to the left when $p > \tfrac12$.`,
      r`For large $n$ it is close to $\mathcal{N}(np,\ np(1-p))$; a common rule of thumb asks for $np \ge 10$ and $n(1-p) \ge 10$.`,
      r`For large $n$ and small $p$ it is close to $\operatorname{Pois}(np)$.`,
    ],
  },

  geometric: {
    name: 'Geometric',
    summary: 'The number of independent trials needed to obtain the first success.',
    intro: [
      r`Keep repeating a trial with success probability $p$ until it succeeds for the first time. The geometric distribution describes how many trials that takes: $k-1$ failures followed by one success.`,
      r`This page uses the convention that counts the trials, so $X \in \{1, 2, 3, \dots\}$. Some books count only the failures before the first success, which shifts everything down by one.`,
    ],
    params: { p: 'probability of success in each trial' },
    examples: [
      'The number of rolls of a die until the first six.',
      'The number of attempts until a connection succeeds.',
      'The number of items inspected until the first defective one is found.',
    ],
    properties: [
      r`Memoryless: $P(X > m + n \mid X > m) = P(X > n)$. Having already failed $m$ times does not change the outlook. It is the only discrete distribution with this property.`,
      r`The probabilities decrease by the constant factor $1-p$ from each value to the next, so the mode is always $1$.`,
      r`The survival function is simple: $P(X > k) = (1-p)^k$.`,
      r`It is the discrete counterpart of the exponential distribution.`,
      r`The sum of $r$ independent geometric variables counts the trials up to the $r$-th success, which is a (shifted) negative binomial variable.`,
    ],
  },

  'negative-binomial': {
    name: 'Negative binomial',
    summary: 'The number of failures that occur before the $r$-th success.',
    intro: [
      r`Repeat independent trials with success probability $p$ and stop at the $r$-th success. The negative binomial distribution describes the number of failures seen along the way.`,
      r`It is also widely used simply as a flexible distribution for counts. Its variance is always larger than its mean, so it fits count data that are more spread out than a Poisson distribution allows ("over-dispersed" data).`,
    ],
    params: {
      r: 'number of successes to wait for',
      p: 'probability of success in each trial',
    },
    examples: [
      'The number of failed sales calls before the third sale.',
      'Counts of sequencing reads per gene in RNA-seq experiments.',
      'The number of insurance claims per policy holder, or accidents per worker.',
      'The number of days of absence per student in a school year.',
    ],
    properties: [
      r`With $r = 1$ it is the geometric distribution (counting failures rather than trials).`,
      r`It is the sum of $r$ independent copies of that geometric variable, so the mean and variance are $r$ times as large.`,
      r`Over-dispersion: $\operatorname{Var}(X) = \mathbb{E}[X]/p > \mathbb{E}[X]$.`,
      r`It is a Poisson distribution whose rate is itself random and gamma distributed (a gamma–Poisson mixture).`,
      r`As $r \to \infty$ with the mean held fixed at $\lambda$, it converges to $\operatorname{Pois}(\lambda)$.`,
    ],
  },

  hypergeometric: {
    name: 'Hypergeometric',
    summary:
      'The number of successes in $n$ draws without replacement from a population of $N$ items containing $K$ successes.',
    intro: [
      r`A population of $N$ items contains $K$ "successes". Draw $n$ items at random without putting any back. The hypergeometric distribution gives the probability that exactly $k$ of the drawn items are successes.`,
      r`It differs from the binomial distribution in one respect: because items are not replaced, each draw changes the composition of what is left, so the draws are not independent.`,
    ],
    params: {
      N: 'population size',
      K: 'number of successes in the population',
      n: 'number of draws',
    },
    examples: [
      'The number of aces in a five-card poker hand.',
      'The number of defective items in a sample taken from a shipment.',
      "Fisher's exact test for a 2 × 2 contingency table.",
      'Capture–recapture estimates of the size of an animal population.',
    ],
    properties: [
      r`The mean $nK/N$ is the same as for a binomial distribution with $p = K/N$.`,
      r`The variance is smaller than the binomial variance by the finite population correction $\dfrac{N-n}{N-1}$.`,
      r`Symmetry: swapping the roles of $n$ and $K$ leaves the distribution unchanged.`,
      r`When $N$ is much larger than $n$, removing items hardly changes the population, and the distribution is close to $\operatorname{Bin}(n, K/N)$.`,
    ],
  },

  poisson: {
    name: 'Poisson',
    summary:
      'The number of events in a fixed interval when events occur independently at a constant average rate.',
    intro: [
      r`Suppose events happen one at a time, independently of each other, at a constant average rate. The Poisson distribution gives the probability of observing exactly $k$ events in an interval in which $\lambda$ events are expected.`,
      r`It arises as the limit of the binomial distribution when there are very many opportunities for an event and each one is very unlikely, with the expected count $np = \lambda$ held fixed.`,
    ],
    params: { lambda: 'expected number of events in the interval' },
    examples: [
      'The number of calls arriving at a call centre in an hour.',
      'The number of radioactive decays detected in a second.',
      'The number of typing errors on a page.',
      'The number of mutations in a stretch of DNA.',
    ],
    properties: [
      r`The mean and the variance are both equal to $\lambda$.`,
      r`If $X \sim \operatorname{Pois}(\lambda_1)$ and $Y \sim \operatorname{Pois}(\lambda_2)$ are independent, then $X + Y \sim \operatorname{Pois}(\lambda_1 + \lambda_2)$.`,
      r`Thinning: if each event is kept independently with probability $q$, the number kept is $\operatorname{Pois}(q\lambda)$.`,
      r`In a Poisson process with rate $\lambda$, the waiting times between events are independent $\operatorname{Exp}(\lambda)$ variables.`,
      r`For large $\lambda$ it is close to $\mathcal{N}(\lambda, \lambda)$.`,
    ],
  },

  'discrete-uniform': {
    name: 'Discrete uniform',
    summary: 'Every integer from $a$ to $b$ is equally likely.',
    intro: [
      r`The discrete uniform distribution assigns the same probability $1/n$ to each of the $n = b - a + 1$ integers from $a$ to $b$.`,
      r`It is the model for choosing one item from a finite set "at random" with no preference, and the starting point of classical probability, where a probability is the number of favourable outcomes divided by the number of possible outcomes.`,
    ],
    params: { a: 'smallest value', b: 'largest value' },
    examples: [
      'The result of rolling a fair die ($a = 1$, $b = 6$).',
      'Drawing a numbered ticket in a raffle.',
      'A random digit from 0 to 9.',
    ],
    properties: [
      r`It is symmetric about its mean $\tfrac{a+b}{2}$, so the skewness is zero.`,
      r`Among all distributions on the same $n$ values it has the largest entropy, $\ln n$: it is the least informative choice.`,
      r`Every value is a mode.`,
      r`As the number of values grows over a fixed range, it approaches the continuous uniform distribution.`,
    ],
  },
};

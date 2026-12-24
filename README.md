# Estimate Window

An offline worksheet for practicing percentage-based sports estimates. Set a target and a minimum score to find the full interval of qualifying integer guesses. Test a guess or compare the last qualifying value with its immediate neighbor.

## Start

Keep `index.html`, `style.css` and `score.js` in one directory and open `index.html` in a modern browser. No installation, web server or account is needed. The calculator makes no network requests and stores no input.

## Try the examples

With 90 as the minimum, estimate Golden State’s fourth-quarter points in Game 7 of the 2016 NBA Finals. For the actual tally of 13, the qualifying range is 12 through 14. A guess of 15 earns 84 points.

Switch to Patrick Mahomes’s 580 regular-season pass attempts in 2018. A guess of 600 is off by 20 yet earns 96 points. The target sets the scale of the penalty.

## Derivation

For a positive integer target T and a nonnegative integer guess G, use the scoring rule from [Closest to the Pin](https://closesttothepin.net/).

    points = max(0, 100 − ceil(100 × |G − T| / T))

To earn at least M points for an integer M from 1 to 100, the rounded penalty must be no greater than 100 − M. Since this limit is an integer, the unrounded penalty must satisfy the same inequality. The largest allowable integer gap is therefore

    R = floor((100 − M) × T / 100)

Both endpoints of [T − R, T + R] qualify. A minimum of zero admits every nonnegative integer because scores cannot fall below zero.

The worksheet accepts targets up to one billion and test guesses up to two billion. This keeps integer products exact and leaves room to inspect the first excluded guess. Leave the guess blank to study just the interval. The worksheet does not read or affect game results.

## Tests

With Node.js 18 or newer, run `node --test score.test.js`. The tests cover known scores, rounding boundaries, all positive minimum scores on representative targets and invalid input.

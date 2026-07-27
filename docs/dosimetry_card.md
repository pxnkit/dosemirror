# Reduced-order dosimetry card

## Scope

Static in-vitro wells with a uniform liquid column and a cell-facing absorbing boundary.

## Transport terms

Settling velocity follows Stokes settling:

```text
v_s = delta_rho * g * d_h^2 / (18 * mu)
```

Brownian diffusion follows Stokes-Einstein:

```text
D = k_B * T / (3 * pi * mu * d_h)
```

The reduced deposition rate is:

```text
k = v_s / h + pi^2 * D / (4 * h^2)
```

The delivered fraction at time `t` is:

```text
f(t) = 1 - exp(-k * t)
```

## Required inputs

- Hydrodynamic diameter
- Effective agglomerate density
- Liquid height
- Well volume
- Well area
- Nominal concentration
- Exposure duration

## Uncertainty interval

The current interval evaluates corners formed by:

- Hydrodynamic diameter at minus 15 percent and plus 15 percent
- Effective density at minus 10 percent and plus 10 percent
- Liquid height at minus 5 percent and plus 5 percent

This is a bounded engineering interval, not a posterior credible interval.

## Limiting cases

- Zero duration returns zero delivered fraction
- Missing critical input returns `not_identifiable`
- Nonphysical geometry returns `out_of_scope`
- Delivered fraction remains between zero and one
- Delivered fraction is nondecreasing with time

## Unsupported behavior

- Full ISDD equivalence
- Convection
- Dissolution
- Dynamic aggregation
- Irregular particle shape
- Complex boundary conditions
- In-vivo translation

## Validation status

Analytic and property tests are implemented.

Validation against measured deposition subsets remains required before scientific claims.

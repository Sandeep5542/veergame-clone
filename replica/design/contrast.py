#!/usr/bin/env python3
"""
WCAG Contrast Checker for VeerGame Clone Design Tokens
Validates all color pairs in tokens.json meet AA standards.
Exits with code 1 on any failure.
"""

import json
import sys
import re
from typing import Dict, Tuple, List

def parse_color(color: str) -> Tuple[int, int, int]:
    """Parse hex color to RGB tuple."""
    color = color.strip()
    if color.startswith('#'):
        color = color[1:]
    if len(color) == 3:
        color = ''.join([c*2 for c in color])
    if len(color) == 6:
        return tuple(int(color[i:i+2], 16) for i in (0, 2, 4))
    # Handle rgba
    match = re.match(r'rgba?\((\d+),\s*(\d+),\s*(\d+)', color)
    if match:
        return tuple(int(g) for g in match.groups())
    # Handle named colors (basic)
    named = {
        'white': (255, 255, 255),
        'black': (0, 0, 0),
        'transparent': (0, 0, 0),  # Will be handled with alpha
    }
    if color.lower() in named:
        return named[color.lower()]
    raise ValueError(f"Cannot parse color: {color}")

def relative_luminance(rgb: Tuple[int, int, int]) -> float:
    """Calculate relative luminance per WCAG 2.1."""
    def channel(c):
        c = c / 255.0
        return c / 12.92 if c <= 0.03928 else ((c + 0.055) / 1.055) ** 2.4
    r, g, b = rgb
    return 0.2126 * channel(r) + 0.7152 * channel(g) + 0.0722 * channel(b)

def contrast_ratio(l1: float, l2: float) -> float:
    """Calculate contrast ratio between two luminances."""
    lighter = max(l1, l2)
    darker = min(l1, l2)
    return (lighter + 0.05) / (darker + 0.05)

def resolve_color(value: str, roles: Dict) -> Tuple[int, int, int]:
    """Resolve a color value that may reference other roles."""
    value = value.strip()
    # Direct hex/rgb
    if value.startswith('#') or value.startswith('rgb'):
        return parse_color(value)
    # Reference to another role (e.g., "accent.base" or "var(--color-accent-base)")
    if value.startswith('var(--'):
        # Extract the CSS variable name
        match = re.match(r'var\(--([^)]+)\)', value)
        if match:
            var_name = match.group(1)
            # Convert CSS var to role path: color-accent-base -> accent.base
            role_path = var_name.replace('color-', '').replace('-', '.')
            return resolve_role(role_path, roles)
    # Direct role reference
    return resolve_role(value, roles)

def resolve_role(path: str, roles: Dict) -> Tuple[int, int, int]:
    """Resolve a dot-notation path like 'accent.base' to RGB."""
    parts = path.split('.')
    current = roles
    for part in parts:
        if part not in current:
            raise KeyError(f"Role not found: {path} (at {part})")
        current = current[part]
    if isinstance(current, str):
        return parse_color(current)
    raise ValueError(f"Role {path} is not a color value: {current}")

def check_pair(pair: Dict, roles: Dict) -> Tuple[bool, float, str]:
    """Check a single color pair. Returns (pass, ratio, message)."""
    try:
        fg_rgb = resolve_color(pair['fg'], roles)
        bg_rgb = resolve_color(pair['bg'], roles)
    except (KeyError, ValueError) as e:
        return False, 0, f"Resolution error: {e}"

    fg_lum = relative_luminance(fg_rgb)
    bg_lum = relative_luminance(bg_rgb)
    ratio = contrast_ratio(fg_lum, bg_lum)

    level = pair.get('level', 'AA')
    size = pair.get('size', 'body')

    # WCAG AA requirements
    if level == 'AA':
        required = 4.5 if size == 'body' else 3.0
    elif level == 'AAA':
        required = 7.0 if size == 'body' else 4.5
    else:
        required = 4.5

    passed = ratio >= required
    status = "✓ PASS" if passed else "✗ FAIL"
    msg = f"{status} {pair['name']}: {ratio:.2f}:1 (required {required}:1 for {level} {size})"
    return passed, ratio, msg

def main():
    tokens_path = 'replica/design/tokens.json'
    try:
        with open(tokens_path) as f:
            tokens = json.load(f)
    except FileNotFoundError:
        print(f"Error: {tokens_path} not found")
        return 1
    except json.JSONDecodeError as e:
        print(f"Error: Invalid JSON in {tokens_path}: {e}")
        return 1

    roles = tokens.get('color', {}).get('roles', {})
    pairs = tokens.get('color', {}).get('pairs', [])

    if not pairs:
        print("No color pairs defined in tokens.json")
        return 0

    print(f"Checking {len(pairs)} color pairs against WCAG AA...\n")

    all_passed = True
    results = []

    for pair in pairs:
        passed, ratio, msg = check_pair(pair, roles)
        results.append((pair['name'], passed, ratio, msg))
        if not passed:
            all_passed = False
        print(msg)

    # Summary
    print(f"\n{'='*60}")
    passed_count = sum(1 for _, p, _, _ in results if p)
    total = len(results)
    print(f"Results: {passed_count}/{total} passed")

    if not all_passed:
        print("\nFAILURES:")
        for name, passed, ratio, msg in results:
            if not passed:
                print(f"  - {name}: {ratio:.2f}:1")
        print("\nFix tokens.json and re-run.")
        return 1

    print("\nAll pairs meet WCAG AA requirements!")
    return 0

if __name__ == '__main__':
    sys.exit(main())
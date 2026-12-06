import subprocess, tempfile, os
C_TESTS = [
 ('printf("Hi"); printf("Yo");', "HiYo"),
 ('printf("A\\n\\n");', "A\n\n"),
 ('int a = 3; a = a + 2; printf("%d", a);', "5"),
 ('printf("%d %d", 7, 8);', "7 8"),
 ('float f = 2.5; printf("%.1f", f);', "2.5"),
 ('int a = 10; int b = 3; printf("%d", a - b);', "7"),
 ('int a = 5; int b = a * a; printf("%d", b);', "25"),
 ('int x = 8; if (x == 8) { printf("Eight"); } else { printf("Other"); }', "Eight"),
 ('if (5 != 5) { printf("A"); } else { printf("B"); }', "B"),
 ('int a = 5; if (a > 2 || a > 10) { printf("Yes"); } else { printf("No"); }', "Yes"),
 ('for (int i = 0; i < 3; i++) { printf("*"); }', "***"),
 ('int i = 0; while (i < 2) { printf("%d", i); i++; }', "01"),
 ('int c = 0; for (int i = 1; i <= 10; i++) { c++; } printf("%d", c);', "10"),
 ('int n = 3; while (n > 0) { printf("%d", n); n--; }', "321"),
]
CPP_TESTS = [
 ('cout << "Hi"; cout << "Yo";', "HiYo"),
 ('cout << "A" << endl << "B" << endl;', "A\nB\n"),
 ('int a = 3; a = a + 2; cout << a;', "5"),
 ('cout << 7 << " " << 8;', "7 8"),
 ('string s = "Hi"; cout << s << s;', "HiHi"),
 ('double d = 2.5; cout << d * 2;', "5"),
 ('int a = 10; int b = 3; cout << a - b;', "7"),
 ('int a = 5; int b = a * a; cout << b;', "25"),
 ('int x = 8; if (x == 8) { cout << "Eight"; } else { cout << "Other"; }', "Eight"),
 ('if (5 != 5) { cout << "A"; } else { cout << "B"; }', "B"),
 ('int a = 5; if (a > 2 || a > 10) { cout << "Yes"; } else { cout << "No"; }', "Yes"),
 ('for (int i = 0; i < 3; i++) { cout << "*"; }', "***"),
 ('int i = 0; while (i < 2) { cout << i; i++; }', "01"),
 ('int n = 3; while (n > 0) { cout << n; n--; }', "321"),
]
# C# trace questions, ported 1:1 to C (Console.Write -> printf)
CS_PORT = [
 # lesson 6 arrays
 ('int a[] = {4, 8, 15}; printf("%d", a[1]);', "8"),
 ('int a[] = {1,2,3}; int sum = 0; for (int i = 0; i < 3; i++) { sum += a[i]; } printf("%d", sum);', "6"),
 ('int a[] = {5,2,9}; int m = a[0]; for (int i = 1; i < 3; i++) { if (a[i] > m) { m = a[i]; } } printf("%d", m);', "9"),
 ('int a[] = {1,2,3}; a[1] = 10; printf("%d", a[0] + a[1]);', "11"),
 ('int a[3] = {0}; printf("%d", a[0]);', "0"),
 # lesson 7 methods (inline helper functions)
 ('printf("%d", 2 + 5);', "7"),
 ('int n = 3; n = n * 2; n = n * 2; printf("%d", n);', "12"),
 # bagrut tracing
 ('int x = 5; int y = 3; x = x + y; y = x - y; x = x - y; printf("%d %d", x, y);', "3 5"),
 ('int s = 0; for (int i = 1; i <= 6; i++) { if (i % 2 == 1) { s += i; } } printf("%d", s);', "9"),
 ('int a[] = {3,1,4,1,5}; int c = 0; for (int i = 0; i < 5; i++) { if (a[i] == 1) { c++; } } printf("%d", c);', "2"),
 ('int n = 20; int steps = 0; while (n > 1) { n = n / 2; steps++; } printf("%d", steps);', "4"),
 ('int a = 3, b = 10; int r; if (a > b) { r = a - b; } else { r = b - a; } printf("%d", r);', "7"),
 ('int c = 0; for (int i = 1; i <= 3; i++) { for (int j = 1; j <= 2; j++) { c++; } } printf("%d", c);', "6"),
 ('int a[] = {1,2,3,4}; int t = a[0]; a[0] = a[3]; a[3] = t; printf("%d %d", a[0], a[3]);', "4 1"),
 ('int g = 50; g = g + 10; printf("%d", g >= 55);', "1"),
 ('int c = 0; for (int i = 1; i <= 10; i++) { if (i % 3 == 0) { c++; } } printf("%d", c);', "3"),
 ('int x = 1; while (x < 50) { x = x * 3; } printf("%d", x);', "81"),
 ('int a[] = {4,9,2}; int m = a[0]; for (int i = 1; i < 3; i++) { if (a[i] < m) { m = a[i]; } } printf("%d", m);', "2"),
 ('int x = 5; while (x > 3) { x--; } printf("%d", x);', "3"),
 ('int c = 0; for (int i = 5; i < 8; i++) { c++; } printf("%d", c);', "3"),
 ('int s = 0; for (int i = 0; i < 3; i++) { s = s + 2; } printf("%d", s);', "6"),
 ('int c = 0; for (int i = 1; i <= 5; i++) { if (i == 3) { c++; } } printf("%d", c);', "1"),
]
def run(lang, snippet, expected):
    src = ("#include <stdio.h>\nint main(){ %s return 0; }\n" % snippet) if lang == "c" else \
          ("#include <iostream>\n#include <string>\nusing namespace std;\nint main(){ %s return 0; }\n" % snippet)
    d = tempfile.mkdtemp(); f = os.path.join(d, "t." + ("c" if lang == "c" else "cpp")); exe = f + ".out"
    open(f, "w").write(src)
    cc = ["gcc", "-w", f, "-o", exe] if lang == "c" else ["g++", "-w", f, "-o", exe]
    r = subprocess.run(cc, capture_output=True, text=True)
    if r.returncode: print("COMPILE FAIL", snippet, r.stderr[:200]); return 1
    out = subprocess.run([exe], capture_output=True, text=True).stdout
    if out != expected: print("MISMATCH", snippet, repr(out), repr(expected)); return 1
    return 0
bad = sum(run("c", s, e) for s, e in C_TESTS) + sum(run("cpp", s, e) for s, e in CPP_TESTS) + sum(run("c", s, e) for s, e in CS_PORT)
print("extra checks problems:", bad, "of", len(C_TESTS) + len(CPP_TESTS) + len(CS_PORT))

# python extras
PY = [
 ('print(5 + 3)', "8\n"),
 ('print("5 + 3")', "5 + 3\n"),
 ('x = 5\ny = x\nx = 7\nprint(y)', "5\n"),
 ('a = 2\nb = 3\nprint(a * b)', "6\n"),
 ('name = "Dana"\nprint("Hi", name)', "Hi Dana\n"),
 ('price = 9.5\nprint(price)', "9.5\n"),
 ('x = int("8")\nprint(x + 2)', "10\n"),
 ('a = "5"\nprint(a + a)', "55\n"),
]
pb = 0
for code, exp in PY:
    out = subprocess.run(["python3", "-c", code], capture_output=True, text=True).stdout
    if out != exp: print("PY MISMATCH", code, repr(out)); pb += 1
print("python extras problems:", pb)

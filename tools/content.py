from content_c import C_LESSONS
from content_cpp import CPP_LESSONS
from content_extra import EXTRA_C, EXTRA_CPP
from content_cs import CS_LESSONS, BAGRUT_TRACE, BAGRUT_TASKS, OFFICIAL

for i, L in enumerate(C_LESSONS):
    L["quiz"] = L["quiz"] + EXTRA_C[i + 1]
for i, L in enumerate(CPP_LESSONS):
    L["quiz"] = L["quiz"] + EXTRA_CPP[i + 1]

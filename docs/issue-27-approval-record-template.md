# Approval record for one model-free GPU tensor test (#27)

**Approval status: PENDING. Execution status: NOT RUN.** Keep this template blank in Git. Make a private copy in an approved local record location before filling it in. Keep completed records, workstation identifiers, paths, signatures and logs out of Git and pull requests.

| Scope document | Immutable revision |
| --- | --- |
| #35 runtime manifest and tensor procedure | [cc730810932001fb9a05bf5edeeb27e7a1171c08](https://github.com/udif1515-stack/Autonomous-Agents-Workshop-Project/blob/cc730810932001fb9a05bf5edeeb27e7a1171c08/docs/issue-27-gpu-environment.md) |
| #36 proposed permission in AGENTS.md | [d8620a48078a141b0299dfb757849450ed257c75](https://github.com/udif1515-stack/Autonomous-Agents-Workshop-Project/blob/d8620a48078a141b0299dfb757849450ed257c75/AGENTS.md) |

## Missing workstation evidence

Complete privately from an authorized read-only inventory. The reported adapter and memory remain unverified. The earlier CIM query was denied. Finding the driver utility established only its presence.

| Required evidence | Verified value or private evidence reference |
| --- | --- |
| Owner confirmation of designated workstation or explicit approval of alternative | ______ |
| Windows edition, build and x64 architecture | ______ |
| Actual GPU model, compute capability and total VRAM | ______ |
| Installed NVIDIA driver version and driver-supported CUDA level | ______ |
| Free space on scratch volume (#35 planning estimate: 15 GiB) | ______ |
| Inventory source, date and reviewer | ______ |

If the approved inventory channel cannot supply the evidence, or the inventory differs from the approved target, stop and record the blocker privately.

## Team decisions

| Decision | Status | Reviewer, date and private evidence reference |
| --- | --- | --- |
| Confirm the reviewed #36 permission is in effect on main. Record the merge commit and confirm its scope. | PENDING | ______ |
| Accept the completed workstation inventory for this run. | PENDING | ______ |
| Approve the signed PSF CPython 3.13.13 x64 installer, bundled pip and exactly the ten pinned wheels including torch 2.10.0+cu128. Review official sources, digests, applicable signatures, licenses, CUDA and native-library redistribution terms, bundled notices, current advisories and host-policy compatibility. Limit network staging to the approved files at their official sources. Record signature and digest verification after staging and before installation. | PENDING | ______ |
| Approve the isolated standard-user environment, local scratch directory outside Git and cloud sync, specific installer, registry, profile and temporary writes, staging sources and private result locations. Confirm confinement from credentials, footage and unrelated files, enforced offline installation and testing, and active Defender, SmartScreen, Code Integrity and sandbox controls. | PENDING | ______ |
| After the rule takes effect and before staging anything, give separate written approval for one run of the pinned interpreter setup, venv creation, hash-locked offline wheel installation, dependency check, torch import and synthetic 128 × 128 CUDA matrix multiplication with its documented checks. Approve private recording of versions, memory, numerical result, exit status and failures. | PENDING | ______ |

Complete the five decisions and final sign-off in the private copy before staging. Link or describe the exact access scope in that copy.

| Private run record | Entry |
| --- | --- |
| Run ID and operator | ______ |
| Merge commit on main implementing the reviewed rule | ______ |
| Approved scratch, temporary, log and result locations and permitted installer writes | ______ |
| Approved staging sources and isolation evidence reference | ______ |
| Final team sign-off | PENDING |
| Approver and date | ______ |
| Execution status | NOT RUN |

### Evidence for the private copy after authorization

Leave these fields blank until the corresponding step has actually occurred. The expected tensor result is 128 in every output element. Record the observed check outcome separately.

| Observation | Actual value or private evidence reference |
| --- | --- |
| Installer signature, installer digest and ten wheel digest checks before installation | ______ |
| Free disk space before and after installation | ______ |
| Python, pip, torch and CUDA build versions and dependency-check result | ______ |
| GPU identity and compute capability matched to inventory, measured VRAM and peak allocated bytes | ______ |
| CUDA allocation, kernel execution, synchronization and numerical assertion result | ______ |
| Actual stdout, exit status and first failing stage or error, if any | ______ |

Record a tensor pass only when the inventory matches, all CUDA and numerical checks succeed and the process exits zero. A CPU result cannot satisfy the test. On failure, preserve the environment for review.

Authorization ends on completion or the first mismatch, unexpected access, security block or failure. A repeat requires fresh written approval. Changes to the pinned artifacts or procedure require separate review of the rule. Models, checkpoints, detector loaders, footage, inference, driver changes, paid compute and #28 are outside scope. The [#26 OpenHoopVision prohibition](openhoopvision-baseline-audit.md) applies on every team device. Keep #27 open pending its remaining validation requirements.

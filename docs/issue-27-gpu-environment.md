# Local GPU environment proposal for issue #27

**Decision requested:** review a synthetic CUDA tensor test on Ido's designated Windows workstation using standard 64-bit CPython 3.13.13 and PyTorch 2.10.0+cu128 (CUDA 12.8). Keep #27 open for human approval and observed GPU results. The commands below are a proposed procedure. None ran during preparation. [Issue #27](https://github.com/udif1515-stack/Autonomous-Agents-Workshop-Project/issues/27) · [Repository instructions](../AGENTS.md) · [OpenHoopVision no-go decision](openhoopvision-baseline-audit.md)

## Evidence and assumptions

| Question | Evidence available to the reviewer |
| --- | --- |
| What hardware is available? | The team reports an RTX 5060 Ti with 8 GB. A previous CIM query was denied. Command discovery found `nvidia-smi.exe` but did not establish the adapter, driver, VRAM, or device designation. All remain local prerequisites. |
| Why this build? | NVIDIA lists the RTX 5060 Ti at compute capability 12.0. PyTorch introduced Blackwell support with CUDA 12.8 and publishes the exact standard CPython 3.13 Windows AMD64 wheel below. This establishes a candidate pairing. Kernel execution on this machine is unverified. [NVIDIA GPU table](https://developer.nvidia.com/cuda/gpus) · [PyTorch Blackwell support](https://pytorch.org/blog/pytorch-2.7/) · [Official wheel index](https://download.pytorch.org/whl/cu128/torch/) |
| What driver is required? | Use a team-approved, supported NVIDIA Windows driver listing this GPU and supporting CUDA 12.8 or later. NVIDIA introduced this card in Windows release 576.02. Treat that as historical device support, not a recommendation to install that driver. Driver changes require separate review. The wheel supplies CUDA user-space libraries. The tensor test needs neither a standalone CUDA Toolkit nor nvcc. [NVIDIA driver announcement](https://www.nvidia.com/en-us/geforce/news/geforce-rtx-5060-ti-game-ready-driver/) |
| How much disk? | Publisher metadata gives 2,867,408,009 bytes (2.67 GiB) for the torch wheel and 27.8 MB for the Python installer. Budget **15 GiB free** for staging, the extracted runtime and temporary files. This is a planning estimate. Record free space before and after installation. Model payloads below add about 160–165 MiB each before runtime dependencies. |

## Decisions required before GPU validation

All five decisions below are **pending**. Record the reviewer, date, exact scope and supporting evidence privately. Reference the approved manifest and procedure by revision. Approval of this document alone authorizes no staging, installation, import or execution.

| Decision | What the team must explicitly approve |
| --- | --- |
| 1. Repository permission | Separately review and approve a narrow change to the current installation prohibition before any installation. Define whether the ten-wheel, model-free tensor test is permitted, including staging, installing, importing torch and executing the test. This PR proposes no rule change. The #26 OpenHoopVision no-go applies on every team device. |
| 2. Device and inventory | Confirm Ido's designated workstation or explicitly approve another suitable environment. Accept an authorized read-only inventory covering Windows build, actual GPU, compute capability, VRAM, driver, supported CUDA level and free disk. The CIM denial remains unresolved. Use the team's authorized inventory channel and stop on a security block. |
| 3. Installer and exact package set | Approve the PSF installer, its signature and digest, bundled pip, the ten wheel versions and hashes below, and their exact official sources. Review package licenses, CUDA and native-library redistribution terms, bundled notices, current advisories and compatibility with Windows security policy. Verify staged bytes against approved digests before use. A changed artifact or version requires a revised manifest. |
| 4. Isolation and access | Approve a standard-user runtime, a designated project scratch directory outside Git and cloud sync, and the permitted OS-managed installer, registry, profile and temporary writes. Record where temporary files and logs go. Confirm confinement from credentials, footage and unrelated files, approved network access for staging, and enforced offline installation and testing. A venv provides package isolation only. Keep Defender, SmartScreen, Code Integrity and sandbox controls active. If the installer needs access beyond the approved scope, stop. |
| 5. Operation, inputs and outputs | Authorize only the documented local dependency check and synthetic tensor operation with the approved runtime, no model, no footage and no paid compute. Approve recording versions, GPU memory, numerical result, exit status and errors in the private run record. Keep identifying logs out of Git. Stop on unexpected access, blocked native code, inventory mismatch or test failure. |

**Additional approval before model compatibility testing:** select one detector and immutable revision. Approve the publisher and conversion provenance, checkpoint and training-data rights for the intended use, artifact filenames, sizes and SHA-256 values for weights and configs, plus the full hashed loader dependency set and its licenses. Review the complete loading path, including backbone initialization, and approve a bounded synthetic RGB input, offline execution and private output locations. Record the reviewed loader version, input dimensions and memory ceiling. Separately authorize any permissions needed to obtain and load those exact files. The table of candidates supplies evidence for this decision; neither candidate has approval. Real footage and baseline inference require #28's separate dependencies and execution scope.

## Proposed installation after approval

After all five decisions are recorded and the permission change is in effect, start with a fresh approved scratch directory. Use it as the working directory for each block. Stage the signed installer and ten listed wheels in advance using the Python release page, the official PyTorch CUDA 12.8 index for torch, and the corresponding PyPI release **Files** pages for the other nine. Use only reviewed binary wheels. Select `py3-none-any` for the eight pure Python packages and `cp313-cp313-win_amd64` for torch and MarkupSafe. Verify publisher, hashes, licenses and bundled notices during staging. The runtime install uses only local files.

Place `python-3.13.13-amd64.exe` in the scratch root and the wheels in its `wheelhouse` directory. The installer digest below is the published SHA-256. Check the valid Authenticode signer against the Python Software Foundation and review the release attestations. Use the standard GIL build. [Python release, installer and attestations](https://www.python.org/downloads/release/python-31313/)

```powershell
$root = (Get-Location).Path
$installer = Join-Path $root 'python-3.13.13-amd64.exe'
$signature = Get-AuthenticodeSignature -LiteralPath $installer
if ($signature.Status -ne 'Valid' -or $signature.SignerCertificate.Subject -notmatch 'Python Software Foundation') { throw 'Review installer signature' }
if ((Get-FileHash $installer -Algorithm SHA256).Hash -ne '3c9c81d80f91c002ced86d645422d81432c68c7d9b6b0e974768ca2e449a4d00') { throw 'Installer hash mismatch' }
$target = Join-Path $root 'python'
$result = Start-Process $installer -ArgumentList "/quiet InstallAllUsers=0 TargetDir=`"$target`" Include_launcher=0 Include_test=0 Include_pip=1 AssociateFiles=0 Shortcuts=0 PrependPath=0" -Wait -PassThru
if ($result.ExitCode -ne 0) { throw "Python setup exit $($result.ExitCode)" }
& "$target\python.exe" -I -m venv .venv
if ($LASTEXITCODE -ne 0) { throw 'venv creation failed' }
```

Save this reviewed block as `runtime.lock` in the scratch root. These are the mandatory Windows dependencies declared by the proposed torch wheel for Python 3.13, including mpmath for SymPy and MarkupSafe for Jinja2. pip comes from CPython's bundled ensurepip. No extras are selected. The digests are publisher metadata, pending verification of the staged bytes. [Torch wheel metadata](https://download-r2.pytorch.org/whl/cu128/torch-2.10.0%2Bcu128-cp313-cp313-win_amd64.whl.metadata) · [PyPI release metadata format](https://docs.pypi.org/api/json/)

```text
torch==2.10.0+cu128 --hash=sha256:4d1b0b49c54223c7c04050b49eac141d77b6edbc34aea1dfc74a6fdb661baa8c
filelock==3.20.3 --hash=sha256:4b0dda527ee31078689fc205ec4f1c1bf7d56cf88b6dc9426c4f230e46c2dce1
typing-extensions==4.15.0 --hash=sha256:f0fa19c6845758ab08074a0cfa8b7aecb71c999ca73d62883bc25cc018c4e548
sympy==1.14.0 --hash=sha256:e091cc3e99d2141a0ba2847328f5479b05d94a6635cb96148ccb3f34671bd8f5
networkx==3.6.1 --hash=sha256:d47fbf302e7d9cbbb9e2555a0d267983d2aa476bac30e90dfbe5669bd57f3762
jinja2==3.1.6 --hash=sha256:85ece4451f492d0c13c5dd7c13a64681a86afae63a5f347908daf103ce6d2f67
fsspec==2026.2.0 --hash=sha256:98de475b5cb3bd66bedd5c4679e87b4fdfe1a3bf4d707b151b3c07e58c9a2437
setuptools==82.0.1 --hash=sha256:a59e362652f08dcd477c78bb6e7bd9d80a7995bc73ce773050228a348ce2e5bb
mpmath==1.3.0 --hash=sha256:a0b2b9fe80bbcd81a6647ff13108738cfb482d481d826cc0e02f5b35e5c88d2c
MarkupSafe==3.0.3 --hash=sha256:9a1abfdc021a164803f4d485104931fb8f8c1efd55bc6b748d2f5774e78b62c5
```

```powershell
$py = Join-Path $root '.venv\Scripts\python.exe'
& $py -I -m pip --isolated --disable-pip-version-check install --no-cache-dir --no-index --find-links .\wheelhouse --only-binary=:all: --require-hashes -r .\runtime.lock
if ($LASTEXITCODE -ne 0) { throw 'Stop and review wheel or dependency failure' }
& $py -I -m pip --isolated check
if ($LASTEXITCODE -ne 0) { throw 'Dependency check failed' }
```

## Proposed validation and acceptance evidence

1. **Before installation**, confirm the device with its owner. Obtain an authorized inventory from the workstation owner or device manager including Windows build, GPU model, VRAM, driver version, driver-supported CUDA level and available disk space. The prior CIM denial is unresolved. Stop if the approved channel cannot supply this evidence or the inventory differs. Keep machine identifiers private.
2. **After approval and installation**, record the installer signature, wheel hashes, Python and pip versions, dependency check, then run this deterministic operation. Use an ordinary PowerShell session with the same scratch path and venv interpreter as above. Record actual stdout and exit status privately.

```powershell
& $py -I -c "import struct,sys,torch; assert sys.version_info[:3]==(3,13,13) and struct.calcsize('P')==8; assert torch.__version__=='2.10.0+cu128' and torch.version.cuda=='12.8'; assert torch.cuda.is_available(); p=torch.cuda.get_device_properties(0); print(p.name,p.total_memory,torch.cuda.get_arch_list()); assert '5060 Ti' in p.name and (p.major,p.minor)==(12,0); x=torch.ones((128,128),device='cuda:0'); y=x@x; torch.cuda.synchronize(); assert y.is_cuda and (y==128).all().item(); print(sys.version,torch.__version__,torch.version.cuda,torch.cuda.max_memory_allocated())"
if ($LASTEXITCODE -ne 0) { throw 'Record failure and stop' }
```

3. **Tensor pass** requires exit zero, a matching inventory, CUDA allocation, kernel execution, synchronization and the expected numerical result. Record measured VRAM and peak allocated bytes. On failure, capture the first error and stage, preserve the environment for review, and stop. No CPU fallback counts.
4. **Model compatibility** requires another explicit decision on a detector and its loader. After that approval, run one offline forward pass on a generated RGB frame, batch size one, in inference mode on the verified GPU. Record the revision, hashes, input dimensions, device, elapsed time after synchronization, peak memory and finite logits and boxes of the expected shapes. A synthetic frame tests execution only. Keep real footage and accuracy evaluation under #28 and its dependencies.

## Pretrained detector candidates for a later decision

Both candidates learn the generic COCO `sports ball` class. Neither establishes basketball identity, rim location, shot outcome or performance on small, blurred balls. Review model-card terms, upstream weights and COCO data terms for the proposed use. The following are publisher-declared revisions and SHA-256 values for **model.safetensors**. No artifact was downloaded or loaded.

| Candidate | Why consider it | Pinned artifact |
| --- | --- | --- |
| **First choice: PekingU RT-DETR R50vd** | Publisher card declares Apache-2.0 and COCO. Config maps label 32 to sports ball. The Transformers implementation can use the RT-DETR architecture with its configured ResNet backbone. | 172,175,856 bytes. SHA-256 `5263d5521eff3e356f6cd8a371fd5dfb891725beda5f713674f79669115cdc64`. [Card and files at df939e6](https://huggingface.co/PekingU/rtdetr_r50vd/tree/df939e661d8c52e80608d1ec566561aabd25a4e7) |
| **Alternative: Facebook DETR ResNet-50** | Publisher card declares Apache-2.0 and COCO. This offers a second sports-ball baseline. Check whether the pinned backbone configuration needs timm or tries to obtain additional weights before approving a loader. | 166,587,896 bytes. SHA-256 `830f5e2eeaada8c8c8281779dcc8ab12833972eb8514ed0a35be6c1d4420ad81`. [Card and files at 1d5f47b](https://huggingface.co/facebook/detr-resnet-50/tree/1d5f47bd3bdd2c4bbfa585418ffe6da5028b4c0b) |

For either model, review and hash the pinned JSON config and processor config as well as the tensor file. Safetensors removes pickle deserialization from the weight path. It still requires trusted loader code and resource limits. Before a model run, supply a second reviewed dependency lock covering Transformers, safetensors, imaging libraries and their transitive wheels, validate offline backbone initialization and bound input size and memory. Permit only local reviewed files, built-in architecture code, `use_safetensors=True`, `local_files_only=True` and `trust_remote_code=False`. Reject pickle fallbacks, remote scripts and network fetches. The proposed tensor environment deliberately has no detector loader. [Safetensors format](https://huggingface.co/docs/safetensors/index)

**Current disposition:** documentation and metadata review only. Installation, GPU tensor validation and model compatibility are **NOT RUN**. Issue #27 remains open pending team approval, verified workstation inventory and actual validation.

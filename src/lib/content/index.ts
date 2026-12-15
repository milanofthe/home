import type { ProseParagraph } from './prose';
import type { AccentKey } from '$lib/accents';
import { CONTACT_EMAIL, GITHUB_URL } from '$lib/config';

interface Link {
	text: string;
	href: string;
}

interface ProjectSection {
	heading: string;
	comparison?: { title: string; src: string }[];
	image?: { label: string; src?: string; side?: 'left' | 'right' };
	paragraphs: ProseParagraph[];
	code?: { language: string; source: string };
}

export interface StackPage {
	slug: string;
	title: string;
	accent: AccentKey;
	tagline: string;
	license?: string;
	src: string;
	intro: string;
	sections: ProjectSection[];
	links: Link[];
}

function github(repo: string): Link {
	return { text: 'GitHub', href: repo.includes('/') ? 'https://github.com/' + repo : GITHUB_URL + '/' + repo };
}

export const projectSections: { label: string; items: StackPage[] }[] = [
	{
		label: 'fields and circuits',
		items: [
			{
				slug: 'rapidmom', title: 'RapidMoM', accent: 'rapidpassives',
				tagline: 'RapidMoM computes S-parameters and current densities for planar RF layouts.',
				license: 'Proprietary',
				src: '/images/rapidmom-block-current.png',
				intro: 'For an RF amplifier I need a model of all the metal between the transistors, including the ground and the supply network. I wrote RapidMoM to extract that network directly from a GDS layout and the layer stack of the process. I can then include it in a circuit simulation as a Touchstone file.',
				sections: [
					{
						heading: 'A 180 GHz power amplifier',
						image: { src: '/images/rapidmom-block.png', label: 'Mesh, charge and current' },
						paragraphs: [
							'I took this four-way power amplifier from one of the open IHP SG13G2 tape-outs. I meshed every metal layer and placed a port at each transistor terminal and pad. That gave me 56 ports and 230,945 unknowns.',
							'I drove port W2 at 180 GHz. The charge and current densities are on logarithmic scales spanning seven decades. On 16 threads of an AMD EPYC 9B14 the setup took 227 s and the solve took 1,404 s per frequency. Peak memory use was 63 GB.'
						]
					},
					{
						heading: 'Three turns on TopMetal2',
						comparison: [
							{ title: 'Current density at 1 MHz', src: '/images/rapidmom-spiral-1mhz.png' },
							{ title: 'Current density at 40 GHz', src: '/images/rapidmom-spiral-40ghz.png' }
						],
						paragraphs: [
							'This is a spiral inductor in the same process. It has an outer diameter of 130 um, a trace width of 10 um and a spacing of 3 um. The underpass is on TopMetal1. For both plots I applied 1 V to port 1 and shorted port 2.',
							'At 2 GHz I get an inductance of 0.91 nH and a quality factor of 8.1. The peak Q is 18.3. With a patterned ground shield underneath the same winding the peak Q drops to 15.7.'
						]
					},
					{
						heading: '12 solves for 161 frequencies',
						paragraphs: [
							'For the spiral I wanted S-parameters at 161 frequencies from DC to 40 GHz. I solved the field problem at 12 frequencies and fitted a rational model to the results. To estimate the error I leave out a subset of the solutions, repeat the fit and compare it with the omitted points. I add frequencies where the estimated error exceeds the tolerance.',
							'The whole sweep from the project file to the Touchstone file took 10 s on 12 threads of an AMD Ryzen 9 5950X. I had already tabulated the Green\'s functions for the layer stack.'
						],
						code: { language: 'python', source: 'import rapidmom as rm\n\nproblem, sweep = rm.load("spiral.toml")\nresult = sweep.run(problem)\nproblem.show(result.exact)' }
					},
					{
						heading: 'A patch array on a PCB',
						image: { src: '/images/rapidmom-patch-array.png', label: 'Patch array and far field', side: 'left' },
						paragraphs: [
							'I can also compute the far field from the currents on the conductors. This 2 by 2 patch array has 4,136 unknowns. In a sweep from DC to 12 GHz the resonance is at 9.88 GHz with a return loss of 29.2 dB.'
						]
					},
					{
						heading: 'The solver',
						paragraphs: [
							'I use a full-wave Method of Moments formulation for planar conductors in layered media. The Green\'s functions account for the substrate and the dielectrics between metal layers, so I only have to mesh the conductors. Each port excitation gives me another right hand side for the same matrix.',
							'I compress the interactions between distant parts of the layout in a hierarchical matrix. To precondition GMRES I compute an approximate LU factorization of the entire matrix, including the far field. I reuse the cluster tree across the sweep and compute the factors at each frequency.'
						]
					},
					{
						heading: 'Evaluation kit',
						paragraphs: [
							'I put together eleven examples ranging from on-chip passives in IHP SG13G2 and SkyWater SKY130 to filters and antennas on printed circuit boards. Each example includes the layout, project file, Touchstone results and solver log so you can set up the same problem in another EM solver.'
						]
					}
				],
				links: [{ text: 'Request an evaluation', href: 'mailto:rapidmom@milanrother.com?subject=RapidMoM%20evaluation' }]
			},
			{
				slug: 'sane', title: 'SANE', accent: 'sane',
				tagline: 'SANE derives circuit equations from SPICE netlists and computes parameter sensitivities.',
				license: 'PolyForm Noncommercial / commercial licenses',
				src: '/images/sane-twin-t.png',
				intro: 'In my master\'s thesis I worked out the parameter sensitivities of a circuit from the structure of its nodal equations. I wanted to be able to do that for an arbitrary SPICE netlist, including the parameters inside the transistor models.',
				sections: [
					{
						heading: 'Which component moves the notch?',
						image: { label: 'Twin-T filter', side: 'right' },
						paragraphs: [
							'A Twin-T filter has two branches. At the notch frequency their contributions cancel. If I change one of the capacitors, both the frequency and the depth of the notch can change.',
							'With SANE I can compute the derivative of the complex output voltage with respect to each resistance and capacitance at every frequency in the sweep.'
						]
					},
					{
						heading: 'One transistor',
						image: { src: '/images/sane-common-emitter.png', label: 'Common-emitter stage', side: 'left' },
						paragraphs: [
							'This is a common-emitter amplifier. Most of the graph you see here comes from the Gummel-Poon model of the one transistor in the circuit.',
							{ text: 'I use RSDAG to represent the device equations and differentiate them. A model written in Verilog-A goes into the same graph, so I can also differentiate with respect to its internal parameters.', links: [{ phrase: 'RSDAG', project: 'rsdag' }] }
						]
					},
					{
						heading: 'How I got here',
						paragraphs: [
							{ text: 'My first attempt at symbolic circuit analysis was a little Python library called MiCir in 2019. In 2024 I started working with Ralf Sommer on Analog Insydes. By the time I started SANE I already had a way of tracing and differentiating simulation models from my work on FastSim.', links: [{ phrase: 'FastSim', project: 'fastsim' }] }
						]
					}
				],
				links: [{ text: 'Try SANE', href: 'https://sane.milanrother.com' }, github('sane'), { text: 'Licensing', href: 'mailto:' + CONTACT_EMAIL + '?subject=SANE%20licensing' }]
			},
			{
				slug: 'rapidfem', title: 'RapidFEM', accent: 'rapidpassives',
				tagline: 'RapidFEM solves Maxwell\'s equations in the frequency and time domains.',
				license: 'Open source',
				src: '/images/rapidfem-rfic.png',
				intro: 'I started RapidFEM in 2026 as a Rust port of Robert Fennis\' Python FEM solver EMerge. I also wanted to try a discontinuous Galerkin method in the time domain. Both solvers now take the same geometry, materials and ports from Python.',
				sections: [
					{
						heading: 'An on-chip inductor',
						image: { label: 'On-chip spiral inductor', side: 'right' },
						paragraphs: [
							'The narrow gaps between the turns of this spiral already require a fine mesh. Using second-order elements everywhere adds a lot of unknowns in precisely those regions. In RapidFEM I can mix first- and second-order edge elements in the same mesh.'
						]
					},
					{
						heading: 'A driven problem',
						image: { src: '/images/rapidfem-iris.png', label: 'Waveguide filter at 10.82 GHz', side: 'left' },
						paragraphs: [
							'Here I excited port 1 of an iris-coupled waveguide filter at 10.82 GHz. I wrote a notebook interface so I could inspect the geometry, the tetrahedral mesh and the field at each step of the simulation.'
						]
					},
					{
						heading: 'An eigenmode problem',
						image: { src: '/images/rapidfem-eigenmode.png', label: 'Dielectric resonator', side: 'right' },
						paragraphs: [
							'For the dielectric resonator I left out the excitation and solved for the resonant frequencies and field distributions. This is the second mode at 2.2763 GHz.'
						]
					}
				],
				links: [{ text: 'Open RapidFEM', href: 'https://fem.rapidpassives.org/' }, github('rapidfem')]
			},
			{
				slug: 'rapidmesh', title: 'RapidMesh', accent: 'rapidpassives',
				tagline: 'RapidMesh generates surface and tetrahedral meshes from CAD geometry.',
				license: 'AGPL-3.0',
				src: '/images/rapidmesh-step-part.png',
				intro: 'My first mesher was a quadtree for a 2D electrostatic solver. When I started working on RapidFEM I needed a tetrahedral mesh, often with several materials meeting at the same edge.',
				sections: [
					{
						heading: 'Seven layers of a Luneburg lens',
						image: { src: '/images/rapidmesh-luneburg.png', label: 'Luneburg lens', side: 'right' },
						paragraphs: [
							'I approximated the radial permittivity profile of a Luneburg lens with seven concentric shells. If I meshed each shell independently I would have two unrelated triangulations on each interface.',
							'RapidMesh first discretizes the edges, then triangulates each face once. Both regions use those triangles as their boundary when I fill them with tetrahedra.'
						]
					},
					{
						heading: 'From STEP to finite elements',
						image: { label: 'Surface mesh of a STEP part', side: 'left' },
						paragraphs: [
							'This is the NIST FTC-10 test part imported from STEP. For a second-order mesh I can place the mid-edge nodes on the original curves and surfaces.',
							'The mesh also records which edges and faces belong to a port or a boundary and how each element orients them. I need those signs when I assemble the field equations with edge elements.'
						]
					}
				],
				links: [{ text: 'Open RapidMesh', href: 'https://mesh.rapidpassives.org' }, github('rapidmesh')]
			},
			{
				slug: 'rapidpassives', title: 'RapidPassives', accent: 'rapidpassives',
				tagline: 'RapidPassives generates GDSII layouts for RF components in the browser.',
				license: 'Open source',
				src: '/screenshots/rapidpassives-transformer.png',
				intro: 'During my master\'s thesis I had to generate a lot of slightly different inductors and transformers. Once I had written down how to get the coordinates of a winding from the number of turns, width and spacing, I could generate the layouts directly in Python.',
				sections: [
					{
						heading: 'The first version',
						image: { src: '/images/timeline/rapidpassives-tkinter.png', label: 'The tkinter GUI in 2024', side: 'left' },
						paragraphs: [
							'I put a little tkinter GUI on top of the Python package. Here is what it looked like in 2024. The polygonal windings in the browser version still use the same parametrization.'
						]
					},
					{
						heading: 'From a winding to a layout',
						image: { label: 'Transformer layout', side: 'right' },
						paragraphs: [
							{ text: 'Today I can choose a process, change the winding dimensions and check how the crossovers connect the layers in 3D. I can then export the transformer as GDSII and use the layout and the process stack in RapidFEM.', links: [{ phrase: 'RapidFEM', project: 'rapidfem' }] }
						]
					},
					{
						heading: 'A whole CPU',
						image: { src: '/images/rapidpassives-kai-harris-cpu-render.png', label: 'Openframe CPU' },
						paragraphs: [
							'Of course the GDSII viewer also works on other layouts. This is Kai Harris\' openframe CPU. The 230 MB file contains 11.3 million polygons on 22 layers. The browser reads the file locally.'
						]
					}
				],
				links: [{ text: 'Open RapidPassives', href: 'https://rapidpassives.org' }]
			},
			{
				slug: 'vectfit', title: 'vectfit', accent: 'rslab',
				tagline: 'vectfit fits rational models to sampled multiport frequency responses.',
				license: 'MIT',
				src: '/images/vectfit.svg',
				intro: 'After a frequency sweep I have a table of complex numbers for every pair of ports. To use the result in a transient circuit simulation I need a model that I can evaluate in the time domain. I originally wrote the vector fitting code in Python and later ported it to Rust.',
				sections: [
					{
						heading: 'Two responses, four poles',
						image: { label: 'Two responses with four shared poles' },
						paragraphs: [
							'I sampled two synthetic responses at 60 frequencies each. The two curves share two complex conjugate pole pairs. Each response has its own residues, so the same resonances contribute quite differently to the two curves.'
						]
					},
					{
						heading: 'From a sweep to Verilog-A',
						paragraphs: [
							'For a measured S, Y or Z matrix I generally don\'t know the order in advance. The fitting algorithm adds poles and removes ones that contribute little to the response. I can then check the model for passivity, enforce it if necessary and export the result as Verilog-A.',
							{ text: 'I use RSLAB for the dense linear algebra. The fit runs on the threads the caller supplies through rspool, and I can inspect the individual fitting steps with rsprobe.', links: [{ phrase: 'RSLAB', project: 'rslab' }, { phrase: 'rspool', project: 'rspool' }, { phrase: 'rsprobe', project: 'rsprobe' }] }
						]
					}
				],
				links: [github('vectfit'), { text: 'Python version', href: GITHUB_URL + '/Vectorfitting' }]
			}
		]
	},
	{
		label: 'systems',
		items: [
			{
				slug: 'pathsim', title: 'PathSim', accent: 'pathsim',
				tagline: 'PathSim lets you model and simulate continuous and discrete systems in Python.',
				license: 'MIT',
				src: '/screenshots/pathsim-org.png',
				intro: 'At the beginning of my PhD I tried to emulate an analog computer in Python. I had integrators, summers and amplifiers and could wire them up to solve a differential equation. Towards the end of 2023 I started over. What if each block had its own numerical integrator?',
				sections: [
					{
						heading: 'Two integrators',
						image: { src: '/images/timeline/pathsim-2023.png', label: 'The oscillator test from December 2023', side: 'right' },
						paragraphs: [
							'One of my first tests was a damped harmonic oscillator. The first integrator gives me the velocity and the second one the displacement. I feed both back through amplifiers and add the two contributions to get the acceleration.',
							'I still have 31 ZIP files from before I put PathSim on GitHub. I ran the oscillator test from the oldest one, dated December 17, 2023, to get this plot.'
						]
					},
					{
						heading: 'From a diagram to Python',
						image: { src: '/images/pathsim-pitch.png', label: 'Block diagram, Python model and response' },
						paragraphs: [
							{ text: 'I made this slide in the spring of 2025 to explain the API. Here I used just one integrator. Its initial value is 2 and I apply a unit step after 3 seconds. I can connect one output to several inputs with a single Connection. The step goes to both the adder and the scope. Today you can also draw the diagram in PathView or run the model with FastSim.', links: [{ phrase: 'PathView', project: 'pathview' }, { phrase: 'FastSim', project: 'fastsim' }] }
						]
					},
					{
						heading: 'The tritium fuel cycle',
						image: { src: '/images/timeline/fusion-paper.png', label: 'Tritium fuel cycle models', side: 'left' },
						paragraphs: [
							{ text: 'A couple of years later I got to work with people at MIT and the UK Atomic Energy Authority on a very different system. In our tritium fuel cycle model some blocks describe a component with a single residence time. Others run a finite element simulation of tritium transport with FESTIM.', links: [{ phrase: 'tritium fuel cycle model', href: 'https://arxiv.org/abs/2603.25751' }] },
							{ text: 'I wrote about the framework in JOSS. For my talk at the MUSEN colloquium I went back through the old versions and put together a little history of how it all developed.', links: [{ phrase: 'JOSS', href: 'https://doi.org/10.21105/joss.08158' }, { phrase: 'MUSEN colloquium', href: '/talks/musen-pathsim-2025.pdf' }] }
						]
					}
				],
				links: [{ text: 'PathSim', href: 'https://pathsim.org' }, { text: 'Documentation', href: 'https://docs.pathsim.org' }, github('pathsim/pathsim')]
			},
			{
				slug: 'pathview', title: 'PathView', accent: 'pathsim',
				tagline: 'PathView lets you build and run PathSim models in the browser.',
				license: 'MIT',
				src: '/images/pathview-pid.png',
				intro: 'I spent quite a bit of time writing block diagrams in Python. Of course at some point I also wanted to draw them. PathView started at the MIT Plasma Science and Fusion Center, where we were using PathSim for tritium fuel cycle models. In November 2025 I started rewriting the editor.',
				sections: [
					{
						heading: 'A feedback loop',
						image: { label: 'PID controller' },
						paragraphs: [
							'Here I have a PID controller and a scope in the same diagram. I can change a gain, run the step response and look at the result right next to the controller. Even Python runs in the browser, through Pyodide.'
						]
					},
					{
						heading: 'Adding a block',
						image: { src: '/images/pathview-blocks.png', label: 'Block library', side: 'right' },
						paragraphs: [
							{ text: 'The blocks in the library are Python classes. If I write a toolbox for PathSim, I can load the module in PathView and use those blocks in the editor. For packages that need a native Python installation I can run a local server.', links: [{ phrase: 'PathSim', project: 'pathsim' }] },
							'I can also take a diagram I saved in the browser and convert it to a standalone Python script.'
						],
						code: { language: 'sh', source: 'pip install pathview\npathview convert model.pvm\npython model.py' }
					}
				],
				links: [{ text: 'Open PathView', href: 'https://view.pathsim.org' }, github('pathsim/pathview')]
			},
			{
				slug: 'fastsim', title: 'FastSim', accent: 'fastsim',
				tagline: 'FastSim runs PathSim models in Rust and exports C code.',
				license: 'PolyForm Noncommercial with output terms / commercial licenses',
				src: '/images/fastsim-codegen-ui.png',
				intro: 'I wanted to keep writing my models in Python and get Python out of the inner loop of the simulation. That gets a little tricky if the user can put an arbitrary Python function inside a block.',
				sections: [
					{
						heading: 'Tracing a Python function',
						image: { src: '/images/fastsim-pathview-model.png', label: 'FastSim in PathView', side: 'right' },
						paragraphs: [
							'When I trace a function I pass it symbolic inputs. The arithmetic operations in the function build a graph. I can differentiate the graph to get the Jacobian for an implicit solver and compile the operations to native code.',
							{ text: 'I kept the Python API of PathSim. This is a FastSim model running in PathView, with the Rust engine compiled to WebAssembly.', links: [{ phrase: 'PathSim', project: 'pathsim' }, { phrase: 'PathView', project: 'pathview' }] }
						]
					},
					{
						heading: 'Taking the model out of Python',
						image: { label: 'C code generation' },
						paragraphs: [
							'I can generate C99 from the same graph. In the code generation window I can choose a solver, the numeric type and how the model is split into source and header files. The generated code only needs the standard math library.',
							'I use sim.verify_c() to compile the generated C locally and compare the signals sample by sample with the simulation in FastSim.'
						]
					}
				],
				links: [{ text: 'Documentation', href: 'https://fast.pathsim.org' }, { text: 'Licensing', href: 'mailto:info@pathsim.org?subject=FastSim%20licensing' }]
			},
			{
				slug: 'solvers', title: 'solvers', accent: 'neutral',
				tagline: 'The library computes stability regions and checks the order of time integration methods.',
				license: 'MIT',
				src: '/screenshots/solvers-library.png',
				intro: 'The first version of PathSim had forward Euler. Adams-Bashforth came pretty much immediately afterwards. When I started simulating more demanding systems I spent about three months trying out every Butcher tableau I could get my hands on.',
				sections: [
					{
						heading: 'From the paper to a method',
						image: { label: 'Stability regions' },
						paragraphs: [
							'I eventually started collecting the coefficients together with a reference to the original paper. Each method has a JSON file. The browser computes the order conditions and the stability region from the coefficients. For rational entries I can check the order conditions exactly.'
						]
					},
					{
						heading: 'Measuring the order',
						image: { src: '/images/solvers-pathsim-convergence.png', label: 'Convergence tests in 2024' },
						paragraphs: [
							{ text: 'I also wanted to check the code I had written for PathSim. Here I ran the same problem with successively smaller time steps and plotted the error against the step size. These are some of my original convergence tests from 2024.', links: [{ phrase: 'PathSim', project: 'pathsim' }] }
						]
					}
				],
				links: [{ text: 'Browse methods', href: 'https://solvers.milanrother.com' }, github('solvers')]
			}
		]
	},
	{
		label: 'numerical libraries',
		items: [
			{
				slug: 'rslab', title: 'RSLAB', accent: 'rslab',
				tagline: 'RSLAB solves sparse linear systems with real or complex coefficients.',
				license: 'MIT',
				src: '/images/rslab.svg',
				intro: 'In a frequency sweep I solve a large sparse linear system at every frequency. The entries change, but the connections between the unknowns usually stay exactly the same. How much work can I do before I even start the sweep?',
				sections: [
					{
						heading: 'Fill during elimination',
						image: { label: 'Fill during factorization' },
						paragraphs: [
							'The five-point stencil on this 4 by 4 grid gives a matrix with 64 nonzeros. With the nodes numbered row by row, the lower triangular factor has 40 entries in the original positions and 27 new entries from fill-in.',
							'Eliminating a node couples its remaining neighbors to one another. If I change the order in which I eliminate the nodes, I change how many of those additional entries I have to store.'
						]
					},
					{
						heading: 'One analysis per sweep',
						paragraphs: [
							'I use the sparsity pattern to compute an ordering and estimate the memory and arithmetic cost. In the Python interface I can keep that analysis and pass in a new matrix at each frequency.'
						],
						code: { language: 'python', source: 'import rslab\n\npattern = rslab.analyze(A)\nfor values in matrices:\n    factor = pattern.factor(values)\n    x = factor.solve(b)' }
					},
					{
						heading: 'Direct and iterative solves',
						paragraphs: [
							'RSLAB implements sparse LDL and LU factorizations in Rust. For a circuit I can first permute the matrix into block triangular form and factor each diagonal block separately. I can also use a factorization as a preconditioner for GMRES.'
						]
					}
				],
				links: [github('rslab'), { text: 'Python package', href: 'https://pypi.org/project/rslab/' }]
			},
			{
				slug: 'rsdag', title: 'RSDAG', accent: 'rslab',
				tagline: 'RSDAG compiles model equations and their derivatives into one program.',
				license: 'AGPL-3.0 / commercial licenses',
				src: '/images/rsdag.svg',
				intro: 'When I was working on FastSim and SANE I kept coming back to the same problem. I had a set of equations and needed both their values and their derivatives, often thousands of times with slightly different inputs. In September 2026 I put the expression graph code in a separate Rust library.',
				sections: [
					{
						heading: 'A diode',
						image: { label: 'Diode current and conductance' },
						paragraphs: [
							'The current through an ideal diode is I = Is * (exp(kV) - 1), where Is is the saturation current. Differentiating with respect to the voltage gives me the small-signal conductance G = Is * k * exp(kV).',
							'The prolog computes k once for a given ideality factor and thermal voltage. At each voltage, the current and its derivative share one evaluation of the exponential.'
						]
					},
					{
						heading: 'Inside a Newton iteration',
						paragraphs: [
							{ text: 'In SANE I compile the residuals and the nonzero entries of the Jacobian together. At each iteration I pass in the current node voltages and branch currents. The program writes the results into the buffers the circuit solver uses for the next linear solve.', links: [{ phrase: 'SANE', project: 'sane' }] },
							'The same sequence of operations can run in an interpreter or as native code on x86-64 and AArch64.'
						]
					}
				],
				links: [github('rsdag'), { text: 'Licensing', href: 'mailto:' + CONTACT_EMAIL + '?subject=RSDAG%20licensing' }]
			},
			{
				slug: 'rspool', title: 'rspool', accent: 'rslab',
				tagline: 'With rspool, several Rust libraries share one pool of worker threads.',
				license: 'MIT',
				src: '/images/rspool.svg',
				intro: 'A frequency sweep can run several frequencies in parallel. The linear solver inside each frequency step can also use several threads. I wrote rspool so both levels can work within the same thread budget.',
				sections: [
					{
						heading: 'Two jobs on four threads',
						image: { label: 'Nested work on four threads' },
						paragraphs: [
							'Here the outer section splits four threads between two tasks. Each task can use two threads, including its own. Small sections run on the calling thread when dispatching work would cost more than it saves.'
						]
					},
					{
						heading: 'The cost of a second thread',
						paragraphs: [
							'Starting a parallel section takes time even if the body does nothing. I measure that cost for different numbers of threads when I start the pool. At each section I compare it with an estimate of the work in the loop.',
							{ text: 'For example, vectfit can borrow the caller\'s pool for a fit. If I call it without a pool, the same code runs on the calling thread. You can try the nested case with the sections example in the repository.', links: [{ phrase: 'vectfit', project: 'vectfit' }] }
						],
						code: { language: 'sh', source: 'cargo run --release --example sections -- threads=4' }
					}
				],
				links: [github('rspool'), { text: 'Section example', href: GITHUB_URL + '/rspool/blob/main/examples/sections.rs' }]
			},
			{
				slug: 'rsprobe', title: 'rsprobe', accent: 'rslab',
				tagline: 'rsprobe records time, memory use and iteration counts across solver libraries.',
				license: 'MIT',
				src: '/images/rsprobe.svg',
				intro: 'I use rsprobe to follow a solve through several libraries. Each phase opens a scope. Worker threads inherit the scope of the caller, so their measurements appear under the operation that started them.',
				sections: [
					{
						heading: 'One solve on four threads',
						image: { label: 'Timing scopes for 2,000 inputs' },
						paragraphs: [
							'This example uses 2,000 inputs and four threads. The solve includes five iterations. In the pairs phase, the caller and three workers accumulate four million differences in a single task node.'
						]
					},
					{
						heading: 'Wall time and worker time',
						paragraphs: [
							{ text: 'If four threads spend a millisecond each on the same task, the sum is four milliseconds even if they all ran at the same time. I keep wall time and worker time separate. When I dispatch work through rspool, the worker gets the scope of the caller.', links: [{ phrase: 'rspool', project: 'rspool' }] },
							'I can add quantities like the number of factorizations or nonzeros at the point where I know them. The workload example prints the resulting tree for the run shown above.'
						],
						code: { language: 'sh', source: 'cargo run --example workload --features on -- 2000 4' }
					}
				],
				links: [github('rsprobe'), { text: 'Workload example', href: GITHUB_URL + '/rsprobe/blob/main/examples/workload.rs' }]
			}
		]
	},
	{
		label: 'reference data',
		items: [
			{
				slug: 'em-reference-suite', title: 'EM Reference Suite', accent: 'neutral',
				tagline: 'The suite pairs RF layouts with measurements and numerical reference solutions.',
				src: '/images/em-reference-suite.svg',
				intro: 'Whenever I compare a field solver with a measurement I end up looking for the same things. How thick was the copper? Where exactly were the reference planes? What did the authors use for the dielectric constant? I started collecting the answers together with the layouts and measurements.',
				sections: [
					{
						heading: 'A step in impedance',
						image: { label: 'Stepped impedance microstrip' },
						paragraphs: [
							'Ziad Hatab and his co-authors measured a series of stepped microstrip lines on Megtron 7 from 1 to 150 GHz. The plots show the magnitude and phase of the reflection and transmission coefficients.'
						]
					},
					{
						heading: 'What went into the model?',
						paragraphs: [
							'One of the test structures has a 1 mm long section of 30 ohm line between two 50 ohm lines. The authors measured trace widths of 209 and 94 um respectively, both with a tolerance of 15 um.',
							'The case includes the GDS layout, the layer stack, the port definitions and the measured S-parameters. I record which dimensions came from the paper and which properties I had to assume, like the conductivity of the copper.'
						]
					}
				],
				links: [github('em-reference-suite'), { text: 'Measurement paper', href: 'https://doi.org/10.1109/OJIM.2023.3315349' }]
			},
			{
				slug: 'circuit-reference-suite', title: 'Circuit Reference Suite', accent: 'neutral',
				tagline: 'The suite compares circuit simulators on the same netlists and device models.',
				src: '/images/circuit-reference-suite.png',
				intro: 'I wanted to run the same circuit in several simulators and compare both the solution and the time it took to compute it. Even with a SPICE netlist that takes a little work. The syntax for the analysis, the solver options and the output signals all depend on the simulator.',
				sections: [
					{
						heading: 'One circuit, several input decks',
						paragraphs: [
							'Each circuit has one description of the topology, models and analyses. An adapter writes the input deck for each simulator. I keep the original device model files with their checksums so I can tell which version went into a run.'
						]
					},
					{
						heading: 'How to read the curves',
						image: { label: 'Runtime by circuit simulator' },
						paragraphs: [
							'For each analysis, I divide the runtime of each simulator by the fastest time for that analysis. The curves count how many analyses fall within a given factor of the fastest run.',
							'For example, at a factor of two I count every analysis that a simulator finished in at most twice the best time for that particular analysis. I also compare the signals with reference solutions and plot the error against runtime.'
						]
					}
				],
				links: [github('circuit-reference-suite')]
			}
		]
	},
	{
		label: 'small solvers',
		items: [
			{
				slug: 'nanospice', title: 'nanospice', accent: 'neutral',
				tagline: 'nanospice implements a SPICE circuit simulator in 1,000 lines of Rust.',
				license: 'MIT',
				src: '/images/nanospice-slide-osc.png',
				intro: 'After working on SANE I felt like writing a fairly conventional SPICE simulator. How much of one could I fit into 1,000 lines of Rust? I put everything in one file and added a test that counts the lines.',
				sections: [
					{
						heading: 'Where did the 1,000 lines go?',
						image: { src: '/images/nanospice-slide-budget.png', label: 'Lines per part of the simulator', side: 'right' },
						paragraphs: [
							'I ended up spending more lines on reading the netlist than on solving the circuit. All eleven device models together took 64 lines.',
							'Every device contributes either a current or an equation for a branch voltage. When the parser encounters a junction capacitance it adds a capacitor internally. That way I only had to implement charge storage once.'
						]
					},
					{
						heading: 'A ring oscillator',
						image: { label: 'Ring oscillator transient' },
						paragraphs: [
							'The ring oscillator uses the transient solver with adaptive time steps. The same device models also support operating point calculations, DC sweeps and small-signal AC analysis.',
							'The line count also includes the sparse LU factorization. The real system in a transient step and the complex system in an AC sweep use the same factorization code.'
						]
					}
				],
				links: [github('nanospice')]
			},
			{
				slug: 'nanofem', title: 'nanofem', accent: 'neutral',
				tagline: 'nanofem solves 3D electromagnetic field problems in one Rust source file.',
				license: 'MIT',
				src: '/images/nanofem-mesh.png',
				intro: 'After nanospice I wondered if I could fit a 3D electromagnetic field solver into the same 1,000 lines of Rust. I left the meshing to Gmsh. A short input file assigns materials, boundary conditions and lumped ports to the named groups in the mesh.',
				sections: [
					{
						heading: 'A patch antenna',
						image: { label: 'Patch antenna mesh at the feed', side: 'right' },
						paragraphs: [
							'This cut through the mesh shows the feed of the antenna. The electric field uses first-order Nedelec elements. Each edge points from the lower to the higher global node number, so neighboring tetrahedra agree on the orientation of the shared edge.'
						]
					},
					{
						heading: 'One assembly for a sweep',
						image: { src: '/images/nanofem-field.png', label: 'Electric field at resonance', side: 'left' },
						paragraphs: [
							'Each matrix entry has four coefficients. I multiply them by 1, k0, k0 squared and the square root of k0, where k0 is the free-space wavenumber. The last term comes from the surface resistance of a conducting sheet.',
							'That lets me assemble the coefficients once and combine them at each frequency. Here is a cut through the electric field at resonance.'
						]
					}
				],
				links: [github('nanofem')]
			}
		]
	},
	{
		label: 'tools and infrastructure',
		items: [
			{
				slug: 'falllow', title: 'falllow', accent: 'falllow',
				tagline: 'I use falllow to run builds, tests and simulations on my own machines.',
				src: '/screenshots/falllow-landing.png',
				intro: 'I had a whole bunch of validation cases for RapidFEM and RapidMoM. Each one fit comfortably on a desktop, but running all of them kept the computer I was working on busy for hours. Meanwhile other perfectly good machines were sitting idle.',
				sections: [
					{
						heading: 'Running a job',
						image: { label: 'Compute pool', side: 'right' },
						paragraphs: [
							'I wanted to be able to take a command I was about to run in my terminal and put it on another machine, including the changes I hadn\'t committed yet.',
							'The pool runs the command in a container on a machine with enough capacity. I get the output in my terminal as it runs, along with the exit code when it finishes.'
						],
						code: { language: 'sh', source: 'falllow run -- cargo test' }
					},
					{
						heading: 'The machines at home',
						paragraphs: [
							'The desktops at home sit behind a router. Each runner opens a connection to the server and keeps it open, so I can submit a job from my laptop when I\'m away. I set a limit on the cores and memory each machine contributes.',
							'I can split a set of independent cases across several machines. I also use the pool for GitHub Actions jobs that need a runner for the duration of a build.'
						]
					}
				],
				links: [{ text: 'falllow.com', href: 'https://falllow.com' }, { text: 'Documentation', href: 'https://falllow.com/docs' }]
			},
			{
				slug: 'sanity', title: 'sanity', accent: 'sanity',
				tagline: 'sanity shows a live view of the files in a repository on one canvas.',
				license: 'MIT',
				src: '/screenshots/sanity-app.png',
				intro: 'I often have several coding agents working in the same repository. I wanted to see which files they were touching without having to keep switching between open tabs in my editor.',
				sections: [
					{
						heading: 'Five files at once',
						image: { src: '/images/sanity-change.png', label: 'Five files changing at once', side: 'right' },
						paragraphs: [
							'I put all the files on one canvas, grouped by directory. Each panel contains a read-only view of the file. When an agent writes a file, its panel flashes and the changed lines are highlighted. I can zoom in to read the diff in context or zoom out to follow several changes at once.'
						]
					},
					{
						heading: 'Going back a commit',
						image: { src: '/images/sanity-history.png', label: 'A commit affecting four files', side: 'left' },
						paragraphs: [
							'I can step through the Git history on the same canvas. Here I went back to a commit that touched four files. The directory layout gives me some context when I come back to a project after a while.',
							'The desktop app reads a local checkout. In the web demo you can try this with a few public repositories.'
						]
					}
				],
				links: [{ text: 'Open the demo', href: 'https://sanity.milanrother.com' }, github('sanity')]
			},
			{
				slug: 'negentropy', title: 'negentropy', accent: 'neutral',
				tagline: 'negentropy checks changes to a codebase against rules in YAML files.',
				license: 'MIT',
				src: '/images/negentropy.svg',
				intro: 'When I catch myself making the same comment in a code review for the second time, I try to turn it into a check. I keep the check, the reason for it and an explanation of how to fix the problem together in a YAML file.',
				sections: [
					{
						heading: 'Where can I start a thread?',
						paragraphs: [
							'Suppose I have a library that already manages a pool of workers. I want to know if someone starts a separate thread somewhere inside a solver. In negentropy.toml I can restrict imports of std::thread to the code that implements the runtime.'
						],
						code: { language: 'toml', source: '[imports]\n"std::thread" = ["crates/runtime/src/**"]' }
					},
					{
						heading: 'An existing codebase',
						image: { label: 'Code review checklist' },
						paragraphs: [
							'If a repository already has hundreds of findings, I can check just whether a change adds more. I use negentropy next to work through one group of findings at a time.',
							'The first command compares the findings with the ones on main. The second prints the next group of changes to work through.'
						],
						code: { language: 'sh', source: 'negentropy check --against main\nnegentropy next' }
					}
				],
				links: [github('negentropy')]
			},
			{
				slug: 'whatsmytraffic', title: 'WhatsMyTraffic', accent: 'whatsmytraffic',
				tagline: 'I use WhatsMyTraffic for analytics, forms, sign-ins and bookings on my sites.',
				src: '/screenshots/whatsmytraffic-landing.png',
				intro: 'I started WhatsMyTraffic when I ran out of websites on my Cloudflare Web Analytics account. At the time I could track ten sites. A small VPS cost me two euros a month, so I installed Umami and put all my sites on it.',
				sections: [
					{
						heading: 'From analytics to forms',
						image: { label: 'WhatsMyTraffic', side: 'right' },
						paragraphs: [
							'What I liked about the old setup was that I only had to add a script tag with a site identifier. I kept that part. Then I realized I was paying for a separate service to forward a contact form to my inbox. I already had a server that could do that.',
							'Today I can point a plain HTML form at an endpoint for that site. The form works with JavaScript disabled.'
						]
					},
					{
						heading: 'Booking a call',
						paragraphs: [
							'The contact form and the booking link on this site both use WhatsMyTraffic. When someone books a call, the confirmation includes a calendar invitation.',
							'I can connect a Google Calendar to check availability. For sites where people need to sign in, I also added passwordless login by email.'
						]
					}
				],
				links: [{ text: 'WhatsMyTraffic', href: 'https://whatsmytraffic.com' }, { text: 'Documentation', href: 'https://whatsmytraffic.com/docs' }]
			}
		]
	},
	{
		label: 'other projects',
		items: [
			{
				slug: 'pysimhub', title: 'PySimHub', accent: 'pysimhub',
				tagline: 'PySimHub is a community directory of simulation tools for Python.',
				src: '/screenshots/pysimhub-io.png',
				intro: 'There are quite a few of us writing simulation software in Python. Depending on whether you work on robotics, fluid dynamics or circuits, you might come across completely different packages. Peter Corke, Jared Callaham and I started PySimHub to collect them in one place.',
				sections: [
					{
						heading: 'Looking for a simulator',
						image: { src: '/screenshots/pysimhub-pathsim.png', label: 'PathSim on PySimHub', side: 'right' },
						paragraphs: [
							{ text: 'You can start with the application and browse the projects in that field. Here is the entry for PathSim, the block diagram simulator I work on. If you have written a package yourself or know of one we missed, you can submit it to the directory.', links: [{ phrase: 'PathSim', project: 'pathsim' }] }
						]
					}
				],
				links: [{ text: 'Browse PySimHub', href: 'https://pysimhub.io' }]
			},
			{
				slug: 'scidata', title: 'SciData', accent: 'scidata',
				tagline: 'SciData turns a visual data analysis workflow into a Python script.',
				src: '/screenshots/scidata-app.png',
				intro: 'Say I get a CSV file with a set of measurements. I want to select two columns, fit a curve and plot the residuals. Next week I might get another file from the same experiment. I\'d quite like to run the exact same analysis again.',
				sections: [
					{
						heading: 'From a graph to a script',
						image: { label: 'Data analysis in SciData' },
						paragraphs: [
							'In SciData I can put the individual steps together as a graph. The blocks use pandas for the data, SciPy and statsmodels for the analysis and Plotly for the plots.',
							'Once I have the analysis set up I can export the graph as a Python script. For the next measurement I can change the input file in the script and run it without opening the editor.'
						]
					}
				],
				links: [{ text: 'Open SciData', href: 'https://scidata.io' }]
			},
			{
				slug: 'thesisos', title: 'ThesisOS', accent: 'thesisos',
				tagline: 'ThesisOS lets you search a local collection of papers and follow citations.',
				src: '/screenshots/thesisos-landing.png',
				intro: 'I can often remember what a paper was about long after I\'ve forgotten the title and the names of the authors. Sometimes I even remember which other paper cited it. ThesisOS gives me two ways of finding it again in my collection of PDFs.',
				sections: [
					{
						heading: 'Following a citation',
						image: { label: 'Literature search in ThesisOS', side: 'left' },
						paragraphs: [
							'I can search the indexed papers by topic. For example, a paper about a time integration method might use the name of the method throughout, while my query describes the problem it solves.',
							'If I remember a paper that used the method, I can start there instead. ThesisOS links its references to papers I already have in my library.'
						]
					}
				],
				links: [{ text: 'Open ThesisOS', href: 'https://thesisos.io' }]
			}
		]
	}
];

export const stackPages = projectSections.flatMap(section => section.items);

export function getStackPage(slug: string): StackPage | undefined {
	return stackPages.find(page => page.slug === slug);
}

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
				intro: 'At 180 GHz the supply lines and the ground of a power amplifier are very much part of the RF circuit. RapidMoM extracts the passive network between the transistors and pads from the GDS layout and the process stack. The resulting Touchstone file goes back into the circuit simulation.',
				sections: [
					{
						heading: 'A 180 GHz power amplifier',
						image: { src: '/images/rapidmom-block.png', label: 'Mesh, charge and current' },
						paragraphs: [
							'This four-way power amplifier comes from an open IHP SG13G2 tape-out. The mesh covers every metal layer. With a port at each transistor terminal and pad the model has 56 ports and 230,945 unknowns.',
							'The plots show the charge and current densities with port W2 driven at 180 GHz. Both scales span seven decades. The solve took 27 minutes including setup on 16 threads of an AMD EPYC 9B14. Peak memory use was 63 GB.'
						]
					},
					{
						heading: 'From layout to S-parameters',
						comparison: [
							{ title: 'The integral equation', src: '/images/rapidmom/integral-equation.png' },
							{ title: 'A via between two layers', src: '/images/rapidmom/vias.png' }
						],
						paragraphs: [
							'RapidMoM solves the mixed-potential integral equation on the metal surfaces using the Method of Moments. The dielectric layers and the ground enter through the Green\'s functions. Only the conductors need a mesh.',
							'Each interior edge carries a current and each cell carries a charge. A via adds one vertical current between the cells at its ends. Keeping charge as a separate unknown lets us solve the same equations at DC by setting the frequency to zero.',
							'At each frequency block GMRES solves for all port excitations together. Driving one port with 1 V and shorting the others gives one column of the admittance matrix Y. The S-parameters follow from Y and the port reference impedances.'
						]
					},
					{
						heading: 'Solving the linear system',
						paragraphs: [
							'Nearby parts of the layout couple through dense matrix blocks. For well separated parts, adaptive cross approximation constructs low-rank factors from a few rows and columns. A hierarchical LU factorization of the full operator, including the far blocks, preconditions GMRES.',
							'The nonzero frequencies share the cluster tree and matching for the preconditioner. The DC point has its own analysis. Each frequency gets a separate factorization in double precision.'
						]
					},
					{
						heading: 'Three turns on TopMetal2',
						comparison: [
							{ title: 'Current density at 1 MHz', src: '/images/rapidmom-spiral-1mhz.png' },
							{ title: 'Current density at 40 GHz', src: '/images/rapidmom-spiral-40ghz.png' }
						],
						paragraphs: [
							'The spiral has an outer diameter of 130 um. The three turns on TopMetal2 are 10 um wide and 3 um apart. The underpass runs on TopMetal1. In both simulations the voltage at port 1 is 1 V and port 2 is shorted.',
							'At 2 GHz the inductance is 0.91 nH and the quality factor is 8.1. Adding a patterned ground shield underneath the winding reduces the peak Q from 18.3 to 15.7.'
						]
					},
					{
						heading: '12 solves for 161 frequencies',
						paragraphs: [
							'The Touchstone file for the spiral contains 161 frequency points from DC to 40 GHz. Only 12 of them required a full EM solve. A rational fit gives the S-parameters at the remaining frequencies.',
							'To estimate the error, RapidMoM repeats the fit with a subset of the solutions left out and compares the predictions with those solutions. Where the error exceeds the tolerance, the sweep adds more frequencies. With the Green\'s functions already tabulated, the whole sweep took 10 s on 12 threads of an AMD Ryzen 9 5950X.'
						],
						code: { language: 'python', source: 'import rapidmom as rm\n\nproblem, sweep = rm.load("spiral.toml")\nresult = sweep.run(problem)\nproblem.show(result.exact)' }
					},
					{
						heading: 'A patch array on a PCB',
						image: { src: '/images/rapidmom-patch-array.png', label: 'Patch array and far field', side: 'left' },
						paragraphs: [
							'The far field follows from the current distribution on the four patches and their feed network. The model has 4,136 unknowns. A sweep from DC to 12 GHz gives a resonance at 9.88 GHz with a return loss of 29.2 dB.'
						]
					},
					{
						heading: 'A balun and a waveguide',
						comparison: [
							{ title: 'D-band balun at 155 GHz', src: '/images/rapidmom/balun-device.png' },
							{ title: 'Waveguide at 15 GHz', src: '/images/rapidmom/siw-device.png' }
						],
						paragraphs: [
							{
								text: 'The D-band balun has three ports on the IHP SG13G2 stack. The sweep covers 10 to 200 GHz. [ solve ] [ Python ]',
								links: [
									{ phrase: '[ solve ]', href: '/images/rapidmom/balun-solve.png' },
									{ phrase: '[ Python ]', href: '/images/rapidmom/balun-code.png' }
								]
							},
							{
								text: 'Two rows of vias form the side walls of the substrate-integrated waveguide. The sweep covers 10 to 20 GHz. [ solve ] [ Python ]',
								links: [
									{ phrase: '[ solve ]', href: '/images/rapidmom/siw-solve.png' },
									{ phrase: '[ Python ]', href: '/images/rapidmom/siw-code.png' }
								]
							}
						]
					},
					{
						heading: 'Evaluation kit',
						paragraphs: [
							'The kit contains eleven examples, from on-chip passives in IHP SG13G2 and SkyWater SKY130 to filters and antennas on printed circuit boards. Each includes the layout, project file, Touchstone results and solver log so you can repeat the simulation in another EM tool.'
						]
					},
					{
						heading: 'History',
						paragraphs: [
							{ text: 'The first prototypes of a 2D Method of Moments solver date back to March 2026. Demand for a MoM solver for planar RF layouts got development going in June. RapidMoM, its mesher RapidMesh and the linear algebra library RSLAB grew together from there.', links: [{ phrase: 'RapidMesh', project: 'rapidmesh' }, { phrase: 'RSLAB', project: 'rslab' }] },
							'In July 2026 we started a joint evaluation with RapidRF. We compared RapidMoM with Momentum and finite element simulations on a set of RapidRF test structures in IHP SG13G2.'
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
				intro: 'During my master\'s thesis I worked out the parameter sensitivities of a circuit from the structure of its nodal equations. What would it take to do that for an arbitrary SPICE netlist, all the way down to the parameters of an individual transistor?',
				sections: [
					{
						heading: 'Which component moves the notch?',
						image: { label: 'Twin-T filter', side: 'right' },
						paragraphs: [
							'At the notch frequency the contributions from the two branches of a Twin-T filter cancel. Changing one of the capacitors can shift the notch and change its depth.',
							'At each frequency in the AC sweep, SANE computes the derivative of the complex output voltage with respect to each resistance and capacitance.'
						]
					},
					{
						heading: 'One transistor',
						image: { src: '/images/sane-common-emitter.png', label: 'Common-emitter stage', side: 'left' },
						paragraphs: [
							'There is only one transistor in this common-emitter amplifier. Most of the graph comes from its Gummel-Poon model.',
							{ text: 'The device equations and their derivatives share an expression graph in RSDAG. Verilog-A models go into the same graph, so their internal parameters are accessible to the sensitivity analysis as well.', links: [{ phrase: 'RSDAG', project: 'rsdag' }] }
						]
					},
					{
						heading: 'History',
						paragraphs: [
							{ text: 'SANE is my third go at symbolic circuit analysis. The first was MiCir in 2019, a little library written with just Python\'s math module. Then came the work on sensitivities during my master\'s. In December 2024 I started working with Ralf Sommer on reviving Analog Insydes. In June 2026 I started applying the computational graphs from FastSim to circuits. That became SANE.', links: [{ phrase: 'FastSim', project: 'fastsim' }] }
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
				intro: 'A frequency sweep, an eigenmode analysis and a transient simulation can all start from the same Python description of a device. The geometry, materials and ports stay the same. RapidFEM implements the frequency and time domain solvers in Rust.',
				sections: [
					{
						heading: 'An on-chip inductor',
						image: { label: 'On-chip spiral inductor', side: 'right' },
						paragraphs: [
							'The narrow gaps between the turns of this spiral already require a fine mesh. Second-order elements would add a lot of unknowns precisely there. The mesh can mix first-order elements in the gaps with second-order elements in coarser regions.'
						]
					},
					{
						heading: 'A driven problem',
						image: { src: '/images/rapidfem-iris.png', label: 'Filter at 10.82 GHz', side: 'left' },
						paragraphs: [
							'Port 1 of this iris-coupled waveguide filter is excited at 10.82 GHz. The notebook shows the field in both cavities overlaid on the tetrahedral mesh.'
						]
					},
					{
						heading: 'An eigenmode problem',
						image: { src: '/images/rapidfem-eigenmode.png', label: 'Dielectric resonator', side: 'right' },
						paragraphs: [
							'Which mode did the eigensolver find? The frequency alone is often of little help. This is the field distribution of the second mode of a dielectric resonator at 2.2763 GHz.'
						]
					},
					{
						heading: 'History',
						paragraphs: [
							'RapidFEM started in April 2026 as a Rust port of EMerge by Robert Fennis. The time domain solver came next. I wanted to experiment with running the discontinuous Galerkin operator on a GPU and with model order reduction at the operator level.'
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
				intro: 'Field solvers need a mesh that preserves the interfaces between different materials. For a finite element simulation the tetrahedra on either side of an interface have to agree on every triangle, right down to its three vertices.',
				sections: [
					{
						heading: 'Seven layers of a Luneburg lens',
						image: { src: '/images/rapidmesh-luneburg.png', label: 'Luneburg lens', side: 'right' },
						paragraphs: [
							'The radial permittivity profile of this Luneburg lens is approximated by seven concentric shells. Meshing the shells independently would give two unrelated triangulations on each interface.',
							'RapidMesh discretizes the edges first and triangulates each face once. The two adjacent regions then share the same triangles when the mesher fills them with tetrahedra.'
						]
					},
					{
						heading: 'From STEP to finite elements',
						image: { label: 'STEP surface mesh', side: 'left' },
						paragraphs: [
							'This is the NIST FTC-10 test part imported from STEP. In a second-order mesh the mid-edge nodes lie on the original curves and surfaces.',
							'The mesh records which edges and faces belong to a port or boundary and how each element orients them. Those signs enter the assembly of the field equations for edge elements.'
						]
					},
					{
						heading: 'History',
						paragraphs: [
							{ text: 'My first mesher was a 2D quadtree for a quasi-electrostatic finite volume solver in 2023. In June 2026 I started RapidMesh to replace Gmsh in RapidFEM. The first versions meshed the whole model at once and tried to recover the interfaces afterwards. In September I reversed the order and started with the interfaces.', links: [{ phrase: 'RapidFEM', project: 'rapidfem' }] }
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
				intro: 'RapidPassives grew out of my master\'s thesis on integrated inductors and transformers. For the parameter sweeps I needed many variations of the same winding. A few lines of Python were enough to compute the coordinates of the polygon from the number of turns, trace width and spacing.',
				sections: [
					{
						heading: 'The first version',
						image: { src: '/images/timeline/rapidpassives-tkinter.png', label: 'The tkinter GUI in 2024', side: 'left' },
						paragraphs: [
							'This is the little tkinter GUI I put on top of the Python package in 2024. The windings in the browser version still use the same parametrization.'
						]
					},
					{
						heading: 'From a winding to a layout',
						image: { label: 'Transformer layout', side: 'right' },
						paragraphs: [
							{ text: 'The 3D view makes it easier to check where a winding changes layers and how the crossovers connect. The GDSII file and the process stack together define the geometry for a field simulation in RapidFEM.', links: [{ phrase: 'RapidFEM', project: 'rapidfem' }] }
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
				intro: 'A frequency sweep gives a table of complex numbers for every pair of ports. How do you use that table in a transient circuit simulation? One way is to fit a rational function to each response and use the poles and residues to construct a time domain model.',
				sections: [
					{
						heading: 'Two responses, four poles',
						image: { label: 'Two responses, four poles' },
						paragraphs: [
							'This test uses two synthetic responses sampled at 60 frequencies each. Both share the same two complex conjugate pole pairs. The residues differ, so the same resonances contribute quite differently to the two curves.'
						]
					},
					{
						heading: 'From a sweep to Verilog-A',
						paragraphs: [
							'The order of a model for a measured S, Y or Z matrix is rarely known in advance. The fitting algorithm adds poles and removes ones that contribute little to the response. Before export to Verilog-A, vectfit can check the model for passivity and enforce it if necessary.',
							{ text: 'The original implementation was in Python. The Rust port uses RSLAB for dense linear algebra, borrows worker threads through rspool and records the individual fitting steps with rsprobe.', links: [{ phrase: 'RSLAB', project: 'rslab' }, { phrase: 'rspool', project: 'rspool' }, { phrase: 'rsprobe', project: 'rsprobe' }] }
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
				intro: 'At the beginning of my PhD in 2023 I started writing a little analog computer emulator in Python. You could already wire up integrators, summers and amplifiers. Towards the end of the year I started over with a somewhat unconventional idea. What if each block had its own numerical integrator?',
				sections: [
					{
						heading: 'Two integrators',
						image: { src: '/images/timeline/pathsim-2023.png', label: 'Oscillator test, Dec 2023', side: 'right' },
						paragraphs: [
							'One of my first tests was a damped harmonic oscillator. The first integrator gives the velocity and the second one the displacement. Both signals feed back through amplifiers. Their sum gives the acceleration.',
							'My version control at the time consisted of saving a ZIP file every now and then. I still have 31 of them from December 2023 up to the first commit on GitHub in August 2024. This plot comes from rerunning the oscillator test from the oldest one, dated December 17, 2023.'
						]
					},
					{
						heading: 'From a diagram to Python',
						image: { src: '/images/pathsim-pitch.png', label: 'Block diagram and Python model' },
						paragraphs: [
							{ text: 'This slide is from the spring of 2025. The integrator starts at 2 and the input switches from 0 to 1 after 3 seconds. A single Connection in the Python code takes the step to both the adder and the scope. Today you can also draw the diagram in PathView or run the model with FastSim.', links: [{ phrase: 'PathView', project: 'pathview' }, { phrase: 'FastSim', project: 'fastsim' }] }
						]
					},
					{
						heading: 'The tritium fuel cycle',
						image: { src: '/images/timeline/fusion-paper.png', label: 'Tritium fuel cycle models', side: 'left' },
						paragraphs: [
							{ text: 'A couple of years later I got to work with people at MIT and the UK Atomic Energy Authority on a very different system. In our tritium fuel cycle model some blocks describe a component with a single residence time. Others run a finite element simulation of tritium transport with FESTIM.', links: [{ phrase: 'tritium fuel cycle model', href: 'https://arxiv.org/abs/2603.25751' }] },
							{ text: 'The JOSS paper came out on May 13, 2025. Two days later I gave a talk at the MUSEN colloquium in Braunschweig. The third slide has a little timeline of the development of PathSim.', links: [{ phrase: 'JOSS', href: 'https://doi.org/10.21105/joss.08158' }, { phrase: 'MUSEN colloquium', href: '/talks/musen-pathsim-2025.pdf' }] }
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
				intro: 'Once you have a block diagram simulation framework, at some point you\'d also like to draw the block diagrams. PathView started at the MIT Plasma Science and Fusion Center as a way to build and inspect PathSim models of the tritium fuel cycle.',
				sections: [
					{
						heading: 'A feedback loop',
						image: { label: 'PID controller' },
						paragraphs: [
							'The scope sits right next to the PID controller. Change a gain and run the simulation again to see what happens to the step response. Even Python runs in the browser, through Pyodide.'
						]
					},
					{
						heading: 'Adding a block',
						image: { src: '/images/pathview-blocks.png', label: 'Block library', side: 'right' },
						paragraphs: [
							{ text: 'Each block is a Python class. When you load a PathSim toolbox, PathView inspects the module and adds its blocks to the library. A local Python server can run models that need native packages unavailable in Pyodide.', links: [{ phrase: 'PathSim', project: 'pathsim' }] },
							'A diagram saved in the browser also converts to a standalone Python script.'
						],
						code: { language: 'sh', source: 'pip install pathview\npathview convert model.pvm\npython model.py' }
					},
					{
						heading: 'History',
						paragraphs: [
							'In November 2025 I started rewriting the editor with SvelteKit, SvelteFlow and Pyodide. We then transferred the project to the PathSim organization.'
						]
					}
				],
				links: [{ text: 'Open PathView', href: 'https://view.pathsim.org' }, github('pathsim/pathview')]
			},
			{
				slug: 'fastsim', title: 'FastSim', accent: 'fastsim',
				tagline: 'FastSim runs PathSim models in Rust and exports C code.',
				license: 'PolyForm Noncommercial with output terms / commercial licenses',
				src: '/images/fastsim-codegen-ui.png',
				intro: 'A PathSim model can contain user-defined Python functions. Even with the integrator written in Rust, every evaluation of one of those functions takes you back into Python. How do you get Python out of the inner loop?',
				sections: [
					{
						heading: 'Tracing a Python function',
						image: { src: '/images/fastsim-pathview-model.png', label: 'FastSim in PathView', side: 'right' },
						paragraphs: [
							'FastSim calls the function with symbolic inputs and records the arithmetic operations in a graph. Differentiating the graph gives the Jacobian for an implicit solver. The same operations can then be compiled to native code.',
							{ text: 'The Python API follows PathSim. This model runs in PathView with the Rust engine compiled to WebAssembly.', links: [{ phrase: 'PathSim', project: 'pathsim' }, { phrase: 'PathView', project: 'pathview' }] }
						]
					},
					{
						heading: 'Taking the model out of Python',
						image: { label: 'C code generation' },
						paragraphs: [
							'The same graph also serves as the input to the C99 code generator. The export settings include the solver, numeric type and how the model is split into source and header files. The generated code only needs the standard math library.',
							'For a sample-by-sample comparison with the simulation in FastSim, sim.verify_c() compiles the generated C locally and runs the exported model.'
						]
					},
					{
						heading: 'History',
						paragraphs: [
							{ text: 'Once the PathSim API had settled down in April 2026, I started work on FastSim. Over the next four months I added the compiler, automatic differentiation, FMI export and C code generation. The expression graphs later turned up again in SANE.', links: [{ phrase: 'SANE', project: 'sane' }] }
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
							'Each method has a JSON file with its coefficients and a reference to the original paper. The order conditions and the stability region follow from the coefficients. For rational entries the browser checks the order conditions in exact arithmetic.'
						]
					},
					{
						heading: 'Measuring the order',
						image: { src: '/images/solvers-pathsim-convergence.png', label: 'Convergence tests in 2024' },
						paragraphs: [
							{ text: 'These are some of my original convergence tests for PathSim from 2024. Each point comes from solving the same problem with a different time step. The slope of the error curve gives the observed order.', links: [{ phrase: 'PathSim', project: 'pathsim' }] }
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
				intro: 'In a frequency sweep the entries of the system matrix change at every frequency. Their positions usually stay the same. How much of the work can you do before the sweep even starts?',
				sections: [
					{
						heading: 'Fill during elimination',
						image: { label: 'Fill during factorization' },
						paragraphs: [
							'The five-point stencil on this 4 by 4 grid gives a matrix with 64 nonzeros. With the nodes numbered row by row, the lower triangular factor has 40 entries in the original positions and 27 new entries from fill-in.',
							'Eliminating a node couples its remaining neighbors to one another. The order of elimination determines how many extra entries appear in the factors.'
						]
					},
					{
						heading: 'One analysis per sweep',
						paragraphs: [
							'The sparsity pattern is enough to compute an ordering and estimate the memory and arithmetic cost. In Python the same analysis can be reused for every matrix in the sweep.'
						],
						code: { language: 'python', source: 'import rslab\n\npattern = rslab.analyze(A)\nfor values in matrices:\n    factor = pattern.factor(values)\n    x = factor.solve(b)' }
					},
					{
						heading: 'Direct and iterative solves',
						paragraphs: [
							'RSLAB implements sparse LDL and LU factorizations in Rust. Circuit matrices often split into block triangular form, so each diagonal block can be factored separately. The factors also serve as preconditioners for iterative methods such as GMRES.'
						]
					},
					{
						heading: 'History',
						paragraphs: [
							'I was looking for a sparse direct solver in Rust when I came across feral by John Kitchin. After talking to him I forked it in late June 2026. The first thing to do was to make the scalar type generic. The electromagnetic problems all had complex coefficients.',
							{ text: 'The first matrices came from RapidFEM and RapidMoM. Circuit matrices came later with SANE. The memory estimate came out of a very practical problem. How many factorizations fit on one machine when you run a sweep?', links: [{ phrase: 'RapidFEM', project: 'rapidfem' }, { phrase: 'RapidMoM', project: 'rapidmom' }, { phrase: 'SANE', project: 'sane' }] }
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
				intro: 'At every Newton iteration a simulator evaluates the model equations and their derivatives at a new operating point. Quite a few of the intermediate results depend only on model parameters. Those stay constant for the entire solve.',
				sections: [
					{
						heading: 'A diode',
						image: { label: 'Diode current and conductance' },
						paragraphs: [
							'For an ideal diode the current is I = Is * (exp(kV) - 1), where Is is the saturation current. The small-signal conductance is G = Is * k * exp(kV).',
							'The prolog computes k once for a given ideality factor and thermal voltage. At each voltage, the current and its derivative share one evaluation of the exponential.'
						]
					},
					{
						heading: 'Inside a Newton iteration',
						paragraphs: [
							{ text: 'In SANE the residuals and the nonzero entries of the Jacobian compile into one program. At each iteration the inputs are the current node voltages and branch currents. The program writes the results directly into the buffers for the next linear solve.', links: [{ phrase: 'SANE', project: 'sane' }] },
							'The same sequence of operations can run in an interpreter or as native code on x86-64 and AArch64.'
						]
					},
					{
						heading: 'History',
						paragraphs: [
							{ text: 'While working on FastSim I got interested in just how much you can learn about a system of differential equations from its computational graph. Besides the Jacobian you get its sparsity pattern and can tell which terms are nonlinear. In September 2026 I took the graph code from FastSim and SANE and put it in a library of its own.', links: [{ phrase: 'FastSim', project: 'fastsim' }, { phrase: 'SANE', project: 'sane' }] }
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
				intro: 'Suppose a sweep runs four frequencies in parallel and the linear solver at each frequency starts four threads of its own. On a machine with four cores you now have sixteen threads competing for them. That was the problem behind rspool.',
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
							'Dispatching a parallel section takes time even if its body does nothing. At startup rspool measures that cost for different thread counts. Each section supplies an estimate of the work in its loop.',
							{ text: 'For example, vectfit borrows the caller\'s pool for a fit. Without a pool the same code runs on the calling thread. The sections example in the repository reproduces the nested case.', links: [{ phrase: 'vectfit', project: 'vectfit' }] }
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
				intro: 'A single call to a field solver can go through a mesher, a matrix assembly routine and a linear solver in three different libraries. With rsprobe each phase opens a scope in the same profile.',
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
							{ text: 'If four threads each spend a millisecond on the same task, the sum is four milliseconds even if they all ran at the same time. The report lists wall time and worker time separately. A task dispatched through rspool inherits the scope of its caller.', links: [{ phrase: 'rspool', project: 'rspool' }] },
							'The linear solver can record the number of factorizations and nonzeros in that same scope. The workload example prints the tree shown above.'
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
				intro: 'How thick was the copper? Where exactly were the reference planes? Which value did the authors use for the dielectric constant? These questions come up every time I try to reproduce an RF measurement in a field solver.',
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
							'The case includes the GDS layout, the layer stack, the port definitions and the measured S-parameters. It distinguishes values given in the paper from assumptions such as the conductivity of the copper.'
						]
					}
				],
				links: [github('em-reference-suite'), { text: 'Measurement paper', href: 'https://doi.org/10.1109/OJIM.2023.3315349' }]
			},
			{
				slug: 'circuit-reference-suite', title: 'Circuit Reference Suite', accent: 'neutral',
				tagline: 'The suite compares circuit simulators on the same netlists and device models.',
				src: '/images/circuit-reference-suite.png',
				intro: 'How do you compare the accuracy and runtime of several circuit simulators on the same problem? Even with a SPICE netlist that takes a little work. The syntax for the analysis, the solver options and the output signals all depend on the simulator.',
				sections: [
					{
						heading: 'One circuit, several input decks',
						paragraphs: [
							'Each circuit has one description of the topology, models and analyses. An adapter writes the input deck for each simulator. Checksums identify the exact device model files used in a run.'
						]
					},
					{
						heading: 'How to read the curves',
						image: { label: 'Runtime by circuit simulator' },
						paragraphs: [
							'The horizontal axis gives the runtime relative to the fastest simulator for each analysis. The vertical axis counts the analyses that finished within that factor of the fastest run.',
							'At a factor of two, for example, a run counts if it took at most twice as long as the fastest run of that analysis. A separate comparison plots the error against runtime for cases with reference solutions.'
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
				intro: 'How much of a SPICE simulator fits into 1,000 lines of Rust? The limit includes the netlist parser, the device models and the sparse linear solver. Everything lives in one file and a test counts the lines.',
				sections: [
					{
						heading: 'Where did the 1,000 lines go?',
						image: { src: '/images/nanospice-slide-budget.png', label: 'Lines of Rust by section', side: 'right' },
						paragraphs: [
							'Reading the netlist ended up taking more lines than solving the circuit. All eleven device models together took 64 lines.',
							'Each device contributes either a current or an equation for a branch voltage. The parser turns a junction capacitance into an internal capacitor, so the same code handles charge storage for all the devices.'
						]
					},
					{
						heading: 'A ring oscillator',
						image: { label: 'Ring oscillator transient' },
						paragraphs: [
							'The ring oscillator uses the transient solver with adaptive time steps. The same device models also support operating point calculations, DC sweeps and small-signal AC analysis.',
							'The line count also includes the sparse LU factorization. The real system in a transient step and the complex system in an AC sweep use the same factorization code.'
						]
					},
					{
						heading: 'History',
						paragraphs: [
							{ text: 'After SANE I felt like writing a fairly conventional SPICE simulator. A few conversations with people working on SPICE got me wondering how small it could be. The line limit goes back a little further. Inspired by tinygrad, I spent quite some time trying to keep the Python version of PathSim under 2,000 lines.', links: [{ phrase: 'SANE', project: 'sane' }, { phrase: 'PathSim', project: 'pathsim' }] }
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
				intro: 'A Gmsh mesh and a short text file describe the problem. The file maps the named groups in the mesh to materials, boundaries and lumped ports. The output includes the S-parameters at those ports.',
				sections: [
					{
						heading: 'A patch antenna',
						image: { label: 'Mesh at the antenna feed', side: 'right' },
						paragraphs: [
							'This cut through the mesh shows the feed of the antenna. The electric field uses first-order Nedelec elements. Each edge points from the lower to the higher global node number, so neighboring tetrahedra agree on the orientation of the shared edge.'
						]
					},
					{
						heading: 'One assembly for a sweep',
						image: { src: '/images/nanofem-field.png', label: 'Field at resonance', side: 'left' },
						paragraphs: [
							'Each matrix entry is a linear combination of 1, k0, k0 squared and the square root of k0, where k0 is the free-space wavenumber. The last term comes from the surface resistance of a conducting sheet.',
							'The assembly runs once for the whole sweep. Only the linear combination changes with frequency. The plot shows a cut through the electric field at resonance.'
						]
					},
					{
						heading: 'History',
						paragraphs: [
							{ text: 'After nanospice I wondered if a 3D electromagnetic field solver would fit into the same 1,000 lines. From working on RapidFEM I knew how much code goes into meshing alone, so I left that to Gmsh. There was even room for the ordering and the sparse LDL factorization.', links: [{ phrase: 'nanospice', project: 'nanospice' }, { phrase: 'RapidFEM', project: 'rapidfem' }] }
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
				tagline: 'falllow runs builds, tests and simulations on a pool of your own machines.',
				src: '/screenshots/falllow-landing.png',
				intro: 'The validation runs for RapidFEM and RapidMoM kept my workstation busy for hours at a time. Each job fit comfortably on an ordinary desktop. There were quite a few of those sitting idle.',
				sections: [
					{
						heading: 'Running a job',
						image: { label: 'Compute pool', side: 'right' },
						paragraphs: [
							'The command below runs the tests on another machine with the current contents of the working directory, including uncommitted changes.',
							'The pool reserves cores and memory for the job and runs it in a container. The output appears in the submitting terminal as the tests run. The exit code is the one from cargo test.'
						],
						code: { language: 'sh', source: 'falllow run -- cargo test' }
					},
					{
						heading: 'The machines at home',
						paragraphs: [
							'The desktops at home sit behind a router. Each runner opens a connection to the server and keeps it open, so I can submit a job from my laptop when I\'m away.',
							'Each machine contributes up to a set number of cores and an amount of memory. Independent cases can run on several machines at once. The same pool also provides temporary runners for GitHub Actions.'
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
				intro: 'With several coding agents working in the same repository, it\'s surprisingly hard to follow what changes where. I kept switching between tabs in my editor and eventually put all the files on one canvas.',
				sections: [
					{
						heading: 'Five files at once',
						image: { src: '/images/sanity-change.png', label: 'Five simultaneous edits', side: 'right' },
						paragraphs: [
							'Each file has a read-only panel in its directory. When an agent writes a file the panel flashes and the changed lines are highlighted. Zooming in gives you the diff in context. Zooming out shows several directories at once.'
						]
					},
					{
						heading: 'Going back a commit',
						image: { src: '/images/sanity-history.png', label: 'Four files in one commit', side: 'left' },
						paragraphs: [
							'The same view works for the Git history. This commit touched four files. Stepping through the commits keeps the files in place on the canvas.',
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
				intro: 'When I catch myself making the same comment in a code review for the second time, I try to turn it into a check. A YAML file contains the check, the reason for it and an explanation of how to fix the problem.',
				sections: [
					{
						heading: 'Where can I start a thread?',
						paragraphs: [
							'Suppose a library already manages a pool of workers. Starting another thread inside a solver bypasses that pool. The following rule in negentropy.toml restricts imports of std::thread to the code that implements the runtime.'
						],
						code: { language: 'toml', source: '[imports]\n"std::thread" = ["crates/runtime/src/**"]' }
					},
					{
						heading: 'An existing codebase',
						image: { label: 'Code review checklist' },
						paragraphs: [
							'A first run on a large repository can produce hundreds of findings. For a pull request the interesting question is usually which ones the change introduced.',
							'The first command compares the findings with the ones on main. The second prints the next group of changes to work through.'
						],
						code: { language: 'sh', source: 'negentropy check --against main\nnegentropy next' }
					}
				],
				links: [github('negentropy')]
			},
			{
				slug: 'whatsmytraffic', title: 'WhatsMyTraffic', accent: 'whatsmytraffic',
				tagline: 'WhatsMyTraffic handles analytics, forms, sign-ins and bookings on my sites.',
				src: '/screenshots/whatsmytraffic-landing.png',
				intro: 'At the time my Cloudflare Web Analytics account had room for ten websites. I\'d just run out. A small VPS cost two euros a month, so I installed Umami and put all my sites on it.',
				sections: [
					{
						heading: 'From analytics to forms',
						image: { label: 'WhatsMyTraffic', side: 'right' },
						paragraphs: [
							'What I liked about the old setup was that a single script tag with a site identifier was enough. That part stayed. Then it occurred to me that the same server could just as well forward the contents of a contact form to my inbox.',
							'A plain HTML form can post directly to an endpoint for that site. This also works with JavaScript disabled.'
						]
					},
					{
						heading: 'Booking a call',
						paragraphs: [
							'The contact form and the booking link on this site both use WhatsMyTraffic. When someone books a call, the confirmation includes a calendar invitation.',
							'Google Calendar integration handles availability. For sites where people need to sign in, WhatsMyTraffic can send a login link by email.'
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
							{ text: 'You can browse by application or look up a package by name. This is the entry for PathSim. If you\'ve written a package yourself or know of one we missed, you can submit it to the directory.', links: [{ phrase: 'PathSim', project: 'pathsim' }] }
						]
					}
				],
				links: [{ text: 'Browse PySimHub', href: 'https://pysimhub.io' }]
			},
			{
				slug: 'scidata', title: 'SciData', accent: 'scidata',
				tagline: 'SciData turns a visual data analysis workflow into a Python script.',
				src: '/screenshots/scidata-app.png',
				intro: 'Suppose you get a CSV file with a set of measurements. You select two columns, fit a curve and plot the residuals. A week later another file arrives from the same experiment. How do you repeat exactly the same analysis?',
				sections: [
					{
						heading: 'From a graph to a script',
						image: { label: 'Data analysis in SciData' },
						paragraphs: [
							'In SciData the steps form a graph. The blocks use pandas for the data, SciPy and statsmodels for the analysis and Plotly for the plots.',
							'The export gives you a Python script for the whole graph. For the next measurement you can change the input file and run the script directly.'
						]
					}
				],
				links: [{ text: 'Open SciData', href: 'https://scidata.io' }]
			},
			{
				slug: 'thesisos', title: 'ThesisOS', accent: 'thesisos',
				tagline: 'ThesisOS lets you search a local collection of papers and follow citations.',
				src: '/screenshots/thesisos-landing.png',
				intro: 'Sometimes I remember exactly what a paper was about and have no idea who wrote it or what the title was. Occasionally it\'s easier to remember another paper that cited it.',
				sections: [
					{
						heading: 'Following a citation',
						image: { label: 'Literature search', side: 'left' },
						paragraphs: [
							'ThesisOS indexes the PDFs in a local collection. A search can describe the problem a method solves even when the paper uses the name of the method throughout.',
							'Another way in is through the bibliography of a paper you remember. ThesisOS links its references to papers already in your collection.'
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

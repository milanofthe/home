import type { AccentKey } from '$lib/accents';
import { CONTACT_EMAIL, GITHUB_URL } from '$lib/config';

interface Link {
	text: string;
	href: string;
}

export interface StackPage {
	slug: string;
	title: string;
	accent: AccentKey;
	tagline: string;
	license?: string;
	src: string;
	label: string;
	intro: string;
	example: string;
	code?: { language: string; source: string };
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
				src: '/images/rapidmom-block-current.png', label: '180 GHz amplifier',
				intro: 'I use a 2.5D Method of Moments formulation for chips and printed circuit boards. Each metal layer sits in a stack of dielectrics. The solver returns S, Y and Z parameters as well as the current and charge on each conductor.',
				example: 'This 180 GHz four-way power amplifier comes from an open IHP SG13G2 tape-out. The ports are at the transistor terminals and pads. The model has 56 ports and 230,945 unknowns. The plot shows current density with the input port driven.',
				links: [{ text: 'Request an evaluation', href: 'mailto:rapidmom@milanrother.com?subject=RapidMoM%20evaluation' }]
			},
			{
				slug: 'sane', title: 'SANE', accent: 'sane',
				tagline: 'SANE derives circuit equations from SPICE netlists and computes parameter sensitivities.',
				license: 'PolyForm Noncommercial / commercial licenses',
				src: '/images/sane-twin-t.png', label: 'Twin-T filter',
				intro: 'SANE turns a circuit into a graph of equations. It differentiates the graph to compute the Jacobian for the solver and the sensitivity of the result to device parameters.',
				example: 'A Twin-T filter has a deep notch when the two branches balance. An AC sweep shows where the notch falls. Parameter sensitivities show which component tolerances matter there.',
				links: [{ text: 'Try SANE', href: 'https://sane.milanrother.com' }, github('sane'), { text: 'Licensing', href: 'mailto:' + CONTACT_EMAIL + '?subject=SANE%20licensing' }]
			},
			{
				slug: 'rapidfem', title: 'RapidFEM', accent: 'rapidpassives',
				tagline: 'RapidFEM solves Maxwell\'s equations in the frequency and time domains.',
				license: 'Open source',
				src: '/images/rapidfem-rfic.png', label: 'On-chip spiral inductor',
				intro: 'I use the same Python model of the geometry, materials and ports for a frequency sweep and a transient simulation. RapidFEM implements both solvers in Rust.',
				example: 'For the spiral inductor above, the frequency solver computes fields and S-parameters at selected frequencies. The time domain solver follows a pulse through the structure using a discontinuous Galerkin discretization.',
				links: [{ text: 'Open the notebook', href: 'https://fem.rapidpassives.org/notebook?example=fd_iris_filter' }, { text: 'RapidFEM', href: 'https://fem.rapidpassives.org' }]
			},
			{
				slug: 'rapidmesh', title: 'RapidMesh', accent: 'rapidpassives',
				tagline: 'RapidMesh generates surface and tetrahedral meshes from CAD geometry.',
				license: 'AGPL-3.0',
				src: '/images/rapidmesh-step-part.png', label: 'Surface mesh of a STEP part',
				intro: 'RapidMesh builds a mesh from solid primitives, STEP files or imported surfaces. It meshes each interface once, so adjacent materials share the same nodes and faces.',
				example: 'A field solver also needs to know which faces form a port and how neighboring elements orient their edges. The mesh carries those sets and orientation signs through to the Rust and Python APIs.',
				links: [{ text: 'Open RapidMesh', href: 'https://mesh.rapidpassives.org' }, github('rapidmesh')]
			},
			{
				slug: 'rapidpassives', title: 'RapidPassives', accent: 'rapidpassives',
				tagline: 'RapidPassives generates GDSII layouts for RF components in the browser.',
				license: 'Open source',
				src: '/screenshots/rapidpassives-transformer.png', label: 'Transformer layout',
				intro: 'I started building layout generators during my master\'s thesis on integrated inductors and transformers. RapidPassives lets you change a winding and inspect the resulting metal layers in 2D and 3D.',
				example: 'You can choose a process, set the trace width, spacing and turn count, then export the layout as GDSII. The viewer can also open an existing GDSII file locally.',
				links: [{ text: 'Open RapidPassives', href: 'https://rapidpassives.org' }]
			},
			{
				slug: 'vectfit', title: 'vectfit', accent: 'rslab',
				tagline: 'vectfit fits rational models to sampled multiport frequency responses.',
				license: 'MIT',
				src: '/images/vectfit.svg', label: 'Two responses with four shared poles',
				intro: 'A frequency sweep gives you samples of an S, Y or Z matrix. vectfit fits all entries with one set of poles and a separate set of residues for each entry.',
				example: 'In this test, I sampled two synthetic responses at 60 frequencies. The circles mark the samples and the curves show the fit with two complex conjugate pole pairs. For circuit simulation, vectfit can enforce passivity and export the model as Verilog-A.',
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
				src: '/screenshots/pathsim-org.png', label: 'PathSim website',
				intro: 'PathSim started as my attempt to emulate an analog computer. You connect blocks in Python, choose a solver and run the model. Continuous dynamics, sampled signals and discrete events can share a simulation.',
				example: 'A damped oscillator takes two integrators. The first turns acceleration into velocity and the second turns velocity into position. Feeding both signals back through gains gives the damping and spring forces.',
				links: [{ text: 'PathSim', href: 'https://pathsim.org' }, { text: 'Documentation', href: 'https://docs.pathsim.org' }, github('pathsim/pathsim')]
			},
			{
				slug: 'pathview', title: 'PathView', accent: 'pathsim',
				tagline: 'PathView lets you build and run PathSim models in the browser.',
				license: 'MIT',
				src: '/images/pathview-pid.png', label: 'PID controller',
				intro: 'PathView started at the MIT Plasma Science and Fusion Center. You build a block diagram, run it and inspect the signals on the canvas. By default Python runs in the browser through Pyodide.',
				example: 'In a feedback loop, you can change the PID gains and compare the step responses. If a model needs a native Python package, you can run it on a local Python backend.',
				links: [{ text: 'Open PathView', href: 'https://view.pathsim.org' }, github('pathsim/pathview')]
			},
			{
				slug: 'fastsim', title: 'FastSim', accent: 'fastsim',
				tagline: 'FastSim runs PathSim models in Rust and exports C code.',
				license: 'PolyForm Noncommercial with output terms / commercial licenses',
				src: '/images/fastsim-codegen-ui.png', label: 'C code generation',
				intro: 'FastSim traces Python callbacks into a graph of arithmetic operations. It differentiates that graph and runs the time integration in Rust.',
				example: 'For a model that needs to run outside Python, FastSim can generate C99 source or export a Functional Mock-up Unit. The generated C code only needs the standard math library.',
				links: [{ text: 'Documentation', href: 'https://fast.pathsim.org' }, { text: 'Licensing', href: 'mailto:info@pathsim.org?subject=FastSim%20licensing' }]
			},
			{
				slug: 'solvers', title: 'solvers', accent: 'neutral',
				tagline: 'The library computes stability regions and checks the order of time integration methods.',
				license: 'MIT',
				src: '/screenshots/solvers-library.png', label: 'Stability regions',
				intro: 'Each method has a JSON file with its coefficients and the original publication. The library computes the order conditions and stability region from those coefficients.',
				example: 'You can compare the stability regions of two Runge-Kutta methods of the same order. For rational coefficients, the order checks use exact arithmetic.',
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
				src: '/images/rslab.svg', label: 'Fill during factorization',
				intro: 'During a frequency sweep the matrix entries change, but their positions usually stay the same. RSLAB can reuse the symbolic analysis across the sweep. The Rust implementation includes LDL, LU and a block triangular solver for circuit matrices.',
				example: 'The five-point stencil on this 4 by 4 grid gives a matrix with 64 nonzeros. With the nodes numbered row by row, the lower triangular factor has 40 entries in the original positions and 27 new entries from fill-in.',
				code: { language: 'python', source: 'import rslab\n\npattern = rslab.analyze(A)\nfor values in matrices:\n    factor = pattern.factor(values)\n    x = factor.solve(b)' },
				links: [github('rslab'), { text: 'Python package', href: 'https://pypi.org/project/rslab/' }]
			},
			{
				slug: 'rsdag', title: 'RSDAG', accent: 'rslab',
				tagline: 'RSDAG compiles model equations and their derivatives into one program.',
				license: 'AGPL-3.0 / commercial licenses',
				src: '/images/rsdag.svg', label: 'Diode current and conductance',
				intro: 'A circuit simulator evaluates device equations at every Newton iteration. RSDAG separates expressions that depend only on parameters from those that change with the solution. An interpreter or native machine code can run the resulting program.',
				example: 'For this diode, the prolog computes k once for a given ideality factor and thermal voltage. At each voltage, the current and its derivative share one evaluation of the exponential.',
				links: [github('rsdag'), { text: 'Licensing', href: 'mailto:' + CONTACT_EMAIL + '?subject=RSDAG%20licensing' }]
			},
			{
				slug: 'rspool', title: 'rspool', accent: 'rslab',
				tagline: 'With rspool, several Rust libraries share one pool of worker threads.',
				license: 'MIT',
				src: '/images/rspool.svg', label: 'Nested work on four threads',
				intro: 'A frequency sweep can run several frequencies in parallel. The linear solver inside each frequency step can also use several threads. I wrote rspool so both levels can work within the same thread budget.',
				example: 'Here the outer section splits four threads between two tasks. Each task can use two threads, including its own. Small sections run on the calling thread when dispatching work would cost more than it saves.',
				code: { language: 'sh', source: 'cargo run --release --example sections -- threads=4' },
				links: [github('rspool'), { text: 'Section example', href: GITHUB_URL + '/rspool/blob/main/examples/sections.rs' }]
			},
			{
				slug: 'rsprobe', title: 'rsprobe', accent: 'rslab',
				tagline: 'rsprobe records time, memory use and iteration counts across solver libraries.',
				license: 'MIT',
				src: '/images/rsprobe.svg', label: 'Timing scopes for 2,000 inputs',
				intro: 'I use rsprobe to follow a solve through several libraries. Each phase opens a scope. Worker threads inherit the scope of the caller, so their measurements appear under the operation that started them.',
				example: 'This example uses 2,000 inputs and four threads. The solve includes five iterations. In the pairs phase, the caller and three workers accumulate four million differences in a single task node.',
				code: { language: 'sh', source: 'cargo run --example workload --features on -- 2000 4' },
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
				src: '/images/em-reference-suite.svg', label: 'Stepped impedance microstrip',
				intro: 'To reproduce an RF measurement in a field solver, I need the conductor geometry, layer stack and port definitions. Each case records those inputs and identifies any values I had to reconstruct.',
				example: 'The plot shows measured S-parameters for a stepped microstrip line from Hatab et al. The case files include the source of the measurements and the license for the data.',
				links: [github('em-reference-suite'), { text: 'Measurement paper', href: 'https://doi.org/10.1109/OJIM.2023.3315349' }]
			},
			{
				slug: 'circuit-reference-suite', title: 'Circuit Reference Suite', accent: 'neutral',
				tagline: 'The suite compares circuit simulators on the same netlists and device models.',
				src: '/images/circuit-reference-suite.png', label: 'Runtime by circuit simulator',
				intro: 'Each circuit has one description of its topology, device models and analyses. An adapter writes the input deck in the dialect of each simulator. The repository keeps the original model files with their checksums.',
				example: 'For each analysis, I divide the runtime of each simulator by the fastest time for that analysis. The curves count how many analyses fall within a given factor of the fastest run.',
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
				src: '/images/nanospice-slide-osc.png', label: 'Ring oscillator transient',
				intro: 'After working on SANE, I wanted to see how much of a SPICE simulator I could fit into one source file. A test enforces the line limit, including the netlist parser and sparse LU solver.',
				example: 'The ring oscillator uses the transient solver with adaptive time steps. The same device models also support operating point calculations, DC sweeps and small-signal AC analysis.',
				links: [github('nanospice')]
			},
			{
				slug: 'nanofem', title: 'nanofem', accent: 'neutral',
				tagline: 'nanofem solves 3D electromagnetic field problems in one Rust source file.',
				license: 'MIT',
				src: '/images/nanofem-mesh.png', label: 'Patch antenna mesh at the feed',
				intro: 'I set myself a limit of 1,000 lines for a frequency domain finite element solver. Gmsh supplies the tetrahedral mesh. A text file maps its named groups to materials, boundaries and lumped ports.',
				example: 'The electric field uses first-order Nedelec elements. Each edge points from the lower to the higher global node number, so neighboring tetrahedra agree on the orientation of the shared edge.',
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
				src: '/screenshots/falllow-landing.png', label: 'Compute pool',
				intro: 'I usually have a command that runs locally and another machine with enough free cores and memory to run it faster. With falllow I can submit that command from my working directory.',
				example: 'The pool runs the command in a container on a machine with enough capacity. I get the output in my terminal as it runs, along with the exit code when it finishes.',
				code: { language: 'sh', source: 'falllow run -- cargo test' },
				links: [{ text: 'falllow.com', href: 'https://falllow.com' }, { text: 'Documentation', href: 'https://falllow.com/docs' }]
			},
			{
				slug: 'sanity', title: 'sanity', accent: 'sanity',
				tagline: 'sanity shows a live view of the files in a repository on one canvas.',
				license: 'MIT',
				src: '/screenshots/sanity-app.png', label: 'Files grouped by directory',
				intro: 'I keep sanity open next to the editor to see what my coding agents are changing. Each file has a read-only panel, and the panels are grouped by directory.',
				example: 'When an agent writes a file, its panel flashes and the changed lines are highlighted. I can zoom in to read the diff in context or zoom out to follow several changes at once.',
				links: [{ text: 'Open the demo', href: 'https://sanity.milanrother.com' }, github('sanity')]
			},
			{
				slug: 'negentropy', title: 'negentropy', accent: 'neutral',
				tagline: 'negentropy checks changes to a codebase against rules in YAML files.',
				license: 'MIT',
				src: '/images/negentropy.svg', label: 'Code review checklist',
				intro: 'I can define a check, explain why it matters and describe how to fix a violation in the same file.',
				example: 'If a repository already has hundreds of findings, I can check just whether a change adds more. I use negentropy next to work through one group of findings at a time.',
				code: { language: 'sh', source: 'negentropy check --against main\nnegentropy next' },
				links: [github('negentropy')]
			},
			{
				slug: 'whatsmytraffic', title: 'WhatsMyTraffic', accent: 'whatsmytraffic',
				tagline: 'I use WhatsMyTraffic for analytics, forms, sign-ins and bookings on my sites.',
				src: '/screenshots/whatsmytraffic-landing.png', label: 'WhatsMyTraffic',
				intro: 'I run all four services on one server. Each site has its own forms, settings and dashboard. A plain HTML form can send a message without any client-side JavaScript.',
				example: 'The contact form and the booking link on this site both use WhatsMyTraffic. When someone books a call, the confirmation includes a calendar invitation.',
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
				src: '/screenshots/pysimhub-io.png', label: 'Python simulation projects',
				intro: 'I built PySimHub with Peter Corke and Jared Callaham. We wanted to collect simulation packages from different engineering disciplines in one place.',
				example: 'You can browse by topic, look up a project and submit a package that is missing from the directory.',
				links: [{ text: 'Browse PySimHub', href: 'https://pysimhub.io' }]
			},
			{
				slug: 'scidata', title: 'SciData', accent: 'scidata',
				tagline: 'SciData turns a visual data analysis workflow into a Python script.',
				src: '/screenshots/scidata-app.png', label: 'Data analysis in SciData',
				intro: 'You can start with a CSV file and connect blocks for data preparation, statistical analysis and plotting. The blocks use pandas, SciPy, statsmodels and Plotly.',
				example: 'Once you have the analysis set up, you can export the graph as Python code and run it on another dataset.',
				links: [{ text: 'Open SciData', href: 'https://scidata.io' }]
			},
			{
				slug: 'thesisos', title: 'ThesisOS', accent: 'thesisos',
				tagline: 'ThesisOS lets you search a local collection of papers and follow citations.',
				src: '/screenshots/thesisos-landing.png', label: 'Literature search in ThesisOS',
				intro: 'ThesisOS indexes the PDFs in your research library. Semantic search lets you look for a concept even when different authors use different terms for it.',
				example: 'You can follow the references in a paper to find related work that you already have in your collection.',
				links: [{ text: 'Open ThesisOS', href: 'https://thesisos.io' }]
			}
		]
	}
];

export const stackPages = projectSections.flatMap(section => section.items);

export function getStackPage(slug: string): StackPage | undefined {
	return stackPages.find(page => page.slug === slug);
}

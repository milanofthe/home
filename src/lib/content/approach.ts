import type { ArticlePageContent } from './index';

export const approach = {
	path: '/approach/',
	title: 'How I build solvers',
	intro: "Say you have an hour of compute time and a thousand circuit layouts to try. How many can you simulate, to what accuracy, and what will it cost?",
	sections: [
		{
			heading: 'What can I do once?',
			paragraphs: [
				"In a frequency sweep I solve a linear system at every frequency. The entries in the matrix change, but for a given circuit the positions of the nonzeros usually stay the same. I can work out an elimination order once and reuse it across the sweep.",
				{ text: "The same question comes up in a field solver. So I put the sparse linear algebra in a library of its own, RSLAB. I can optimize the factorization there and test it on matrices from both kinds of solver.", links: [{ phrase: 'RSLAB', project: 'rslab' }] },
				{ text: "I do the same with model equations. RSDAG represents the equations and their derivatives in one graph. If a transistor current and its derivative both need the same exponential, I only have to evaluate it once.", links: [{ phrase: 'RSDAG', project: 'rsdag' }] }
			]
		},
		{
			heading: 'How many jobs fit?',
			image: { src: '/images/rspool.svg', label: 'Four worker threads', side: 'right' },
			paragraphs: [
				"A sweep can run several frequencies in parallel. The factorization at each frequency can use several threads as well. If each loop uses every core, the two levels of parallelism get in each other's way.",
				{ text: "With rspool the libraries share a pool of threads. Memory is often the tighter constraint. I added a memory estimate to RSLAB because I wanted to know how many factorizations I could run side by side before starting them.", links: [{ phrase: 'rspool', project: 'rspool' }] }
			]
		},
		{
			heading: 'How I test a solver',
			paragraphs: [
				{ text: "I built rsprobe to follow a call through the mesher, matrix assembly and linear solver. I can see how much wall time and memory each part took and how many iterations I ran.", links: [{ phrase: 'rsprobe', project: 'rsprobe' }] },
				{ text: "For continuous integration I built falllow. The same machines that run my GitHub Actions jobs also run the simulations I submit from my laptop. I check the results against measurements in the EM Reference Suite and compare simulators on the same netlists in the Circuit Reference Suite.", links: [{ phrase: 'falllow', project: 'falllow' }, { phrase: 'EM Reference Suite', project: 'em-reference-suite' }, { phrase: 'Circuit Reference Suite', project: 'circuit-reference-suite' }] }
			]
		},
		{
			heading: 'From Rust to a Python call',
			paragraphs: [
				{ text: "On top of these libraries I build solvers in Rust with Python APIs. With SANE I start from a circuit netlist. With FastSim I start from a block diagram. I want to be able to install the solver in seconds, hand it a batch of models from Python and know how much time and memory to budget for the run.", links: [{ phrase: 'SANE', project: 'sane' }, { phrase: 'FastSim', project: 'fastsim' }] },
				"If you're a startup renting machines by the second, you're already paying while the solver installs. A megabyte of scratch space per job adds up to a gigabyte across a thousand concurrent jobs. I care about the cost of the whole batch, from a fresh machine to the last result.",
				"An engineer can start a sweep from a notebook. An AI agent can launch many of them in parallel. That's why I offer company-wide licenses for internal design work. The team can choose how many simulations to run without assigning a seat to each user or agent."
			]
		},
		{
			heading: 'Where I think this is going',
			paragraphs: [
				{ text: "How many arithmetic operations does it actually take to solve a problem to a given accuracy? I keep coming back to that question. Numerical analysts have spent decades finding ways to bring that count down.", links: [{ phrase: 'How many arithmetic operations', href: '/writing/' }] },
				"When I compare a learned approximation with a classical method, I want to know what the best implementation of each can do on today's hardware. The more designs an AI agent can generate in an hour, the more it matters how many of them we can check in that hour. That's why I think classical methods will remain commercially valuable if we optimize them for current hardware and make them easy to run from a few lines of Python."
			]
		}
	],
	links: [{ text: 'Selected work', href: '/work/' }, { text: 'Get in touch', href: '/#contact' }]
} satisfies ArticlePageContent;

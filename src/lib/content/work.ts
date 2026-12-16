import type { ArticlePageContent } from './index';

export const work = {
	path: '/work/',
	title: 'Selected work',
	intro: 'I work on problems that range from extracting a circuit model of the metal in an RF amplifier to simulating the fuel cycle of a fusion power plant.',
	sections: [
		{
			heading: 'What does the wiring contribute?',
			image: { src: '/images/rapidmom-block.png', label: '180 GHz power amplifier' },
			paragraphs: [
				"At 180 GHz the ground and supply lines are part of the circuit. To put their effect into a circuit simulation, I need a network model with ports where the transistors and pads connect to the metal.",
				{ text: "I used RapidMoM to extract that network from a four-way power amplifier in an open IHP SG13G2 tape-out. The layout has 56 ports and the mesh has 230,945 unknowns. One frequency took 27 minutes including setup on 16 threads of an AMD EPYC 9B14, with 63 GB of peak memory.", links: [{ phrase: 'RapidMoM', project: 'rapidmom' }] },
				{ text: "In a separate evaluation with RapidRF we compared their SG13G2 test structures against Momentum and finite element simulations. I also put together an evaluation kit with eleven examples you can run in your own EM tool.", links: [{ phrase: 'evaluation kit', href: '/stack/rapidmom/' }] }
			]
		},
		{
			heading: 'Which capacitor moves the notch?',
			image: { src: '/images/sane-twin-t.png', label: 'Twin-T notch filter', side: 'left' },
			paragraphs: [
				"The two branches of a Twin-T filter cancel at the notch frequency. Suppose the capacitors coming off the production line are slightly off their nominal values. Which of them would you buy with a tighter tolerance?",
				{ text: "I use SANE to differentiate the complex output voltage with respect to each component value along the frequency sweep. Multiplying each derivative by the corresponding tolerance gives a first-order estimate of that component's contribution to the error.", links: [{ phrase: 'SANE', project: 'sane' }] },
				{ text: "You can change the component values in the browser and inspect the equations behind the filter.", links: [{ phrase: 'in the browser', href: 'https://sane.milanrother.com/' }] }
			]
		},
		{
			heading: 'Modeling the tritium fuel cycle',
			image: { src: '/images/timeline/fusion-paper.png', label: 'Tritium fuel cycle models', side: 'right' },
			paragraphs: [
				"With researchers at the MIT Plasma Science and Fusion Center and the UK Atomic Energy Authority, I worked on modeling how tritium moves through a fusion power plant. For some components a single residence time is enough. In others we need to resolve transport through a material.",
				{ text: "We wrapped finite element models from FESTIM in PathSim blocks. That lets us replace a simple component model with a spatially resolved one while keeping the connections to the rest of the plant intact.", links: [{ phrase: 'PathSim', project: 'pathsim' }] },
				{ text: "Our paper describes the models and how we coupled them.", links: [{ phrase: 'Our paper', href: 'https://arxiv.org/abs/2603.25751' }] }
			]
		}
	],
	links: [{ text: 'All projects', href: '/projects/' }, { text: 'Get in touch', href: '/#contact' }]
} satisfies ArticlePageContent;

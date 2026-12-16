import type { ArticlePageContent } from './index';
import { writing as otherWriting } from '$lib/data/content.json';

export const writing = {
	path: '/writing/',
	title: 'How many operations does a simulation need?',
	intro: "Suppose I give you a ladder of resistors and ask for the voltage at the far end. How much work would you do to calculate it?",
	sections: [
		{
			heading: 'A thousand nodes',
			paragraphs: [
				"The ladder has 1,000 nodes. A resistor connects each pair of adjacent nodes, and each node has a resistor to ground. I can inject a different current at each node. All resistances are positive. If I number the nodes from left to right, the conductance matrix has just three diagonals.",
				"Let's start with the matrix and the current vector already assembled. I'll count each addition, subtraction, multiplication and division as one operation.",
				"To eliminate the first node, I divide the entry below the diagonal by the pivot. I multiply the result by the entry to the right of the pivot and subtract it from the next diagonal entry. That's three operations. I also need a multiply and a subtraction to update the next entry in the current vector.",
				"After 999 such steps I have one equation left. A single division gives me the voltage at the far end. That's 5 x 999 + 1 = 4,996 operations."
			]
		},
		{
			heading: 'Which voltages do you need?',
			paragraphs: [
				"If you ask for all the voltages, I have to walk back up the ladder. Each step takes a multiplication, a subtraction and a division. That brings the total to 7,993 operations.",
				"Now suppose you give me a second set of currents for the same ladder. I kept the elimination multipliers and the updated diagonal. For the voltage at the far end I only need to update the new current vector and do the final division. That's 1,999 operations.",
				"The circuit hasn't changed. The work depends on which outputs you ask for and what I can reuse from the last solve. These counts describe one algorithm. Finding a lower bound is a much harder question."
			]
		},
		{
			heading: 'Beyond the ladder',
			image: { src: '/images/rslab.svg', label: 'Fill during elimination', side: 'left' },
			paragraphs: [
				{ text: "On a two-dimensional grid, eliminating a node couples its remaining neighbors. Now the order matters. In this example from RSLAB, eliminating the nodes row by row adds 27 entries to the lower triangle. Approximate minimum degree ordering adds 18.", links: [{ phrase: 'RSLAB', project: 'rslab' }] },
				"Counting operations only gets me so far. On a real machine I also measure how much data I move, how much memory I need and how long the batch takes."
			]
		},
		{
			heading: 'A fair comparison with ML',
			paragraphs: [
				"During my master's I used neural networks to model on-chip inductors and transformers. If I were comparing a learned surrogate with a numerical solver today, I'd start by writing down which inputs can change, which outputs I need and how much error I can tolerate.",
				"I'd give both methods the same opportunity to reuse work. For a surrogate I'd count the reference simulations and training. For a direct solver I'd count assembly and factorization. Then I'd measure the cost of each additional query at the required accuracy.",
				"One change to the experiment can make quite a difference. If I vary the currents, I can keep the factors. If I vary the resistors, I generally have to compute them again."
			]
		},
		{ heading: 'More writing', paragraphs: otherWriting }
	],
	links: [{ text: 'How I build solvers', href: '/approach/' }, { text: 'About me', href: '/about/' }]
} satisfies ArticlePageContent;

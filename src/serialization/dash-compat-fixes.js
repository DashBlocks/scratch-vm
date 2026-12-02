/**
 * Fix various backwards-incompatible changes that Scratch made in the spork migration.
 * @param {object} blocks Blocks, mutated in-place.
 */
const fixSporkCompatibility = function (blocks) {
    for (const blockId in blocks) {
        if (!Object.prototype.hasOwnProperty.call(blocks, blockId)) continue;

        const block = blocks[blockId];
        const opcode = block.opcode;

        switch (opcode) {
        // Custom block definition prototype blocks used to be marked as shadow: true, but spork marks as shadow: false.
        // Our scratch-blocks relies on it being shadow: true to prevent moving, so we'll force it to be that way.
        case 'procedures_prototype':
            block.shadow = true;
            break;

        // For completeness with the above, set the argument reporter generators to be shadow: true as well.
        case 'argument_reporter_string_number':
        case 'argument_reporter_boolean': {
            const parent = blocks[block.parent];
            if (parent && parent.opcode === 'procedures_prototype') {
                block.shadow = true;
            }
            break;
        }

        // control_stop used to define a mutation for whether it has a connection below, which is what old
        // scratch-blocks relies on to determine if there is another conneciton below or not. Spork does not define
        // this mutation and relies only on the STOP_OPTION field. We will generate the mutation if it's missing so
        // that a "stop other scripts in sprite" block doesn't cause the workspace to fail to load.
        case 'control_stop': {
            if (!block.mutation) {
                const stopOption = block.fields?.STOP_OPTION?.value;
                const hasNext = stopOption === 'other scripts in sprite' || stopOption === 'other scripts in stage';
                block.mutation = {
                    tagName: 'mutation',
                    hasnext: hasNext ? 'true' : 'false',
                    children: []
                };
            }
            break;
        }
        }
    }
};

/*
 * Transform old expandable blocks, that uses mutation, into new expandable blocks, that uses EXPANDABLE field.
 * @param {object} blocks Blocks, mutated in-place.
 */
const transformExpandableBlocks = function (blocks) {
    for (const blockId in blocks) {
        if (!Object.prototype.hasOwnProperty.call(blocks, blockId)) continue;

        const block = blocks[blockId];
        const opcode = block.opcode;

        switch (opcode) {
        case 'control_if_else_expandable': {
            if (Object.keys(block.fields).includes('EXPANDABLE')) {
                // It's a new expandable block; stop transforming proccess.
                return;
            }
            const branchesCount = parseInt(block.mutation.branches, 10);
            const endsInElse = block.mutation['ends-in-else'] === 'true';
            delete block.mutation;
            block.fields.EXPANDABLE = {
                name: 'EXPANDABLE',
                value: branchesCount * 2 - !endsInElse,
                id: null
            };
            break;
        }

        case 'operator_math_expandable':
        case 'operator_numbers_comparator_expandable':
        case 'operator_conditions_comparator_expandable': {
            if (Object.keys(block.fields).includes('EXPANDABLE')) {
                // It's a new expandable block; stop transforming proccess.
                return;
            }
            const inputCount = parseInt(block.mutation.inputcount, 10);
            let menuValues;
            try {
                const parsed = JSON.parse(block.mutation.menuvalues);
                menuValues = Array.isArray(parsed) ? parsed : [];
            } catch {
                menuValues = [];
            }
            delete block.mutation;
            block.fields.EXPANDABLE = {
                name: 'EXPANDABLE',
                value: inputCount,
                id: null
            };
            for (let i = 0; i < menuValues.length; i++) {
                block.fields['OP' + (i + 2)] = {
                    name: 'OP' + (i + 2),
                    value: menuValues[i],
                    id: null
                };
            }
            break;
        }

        case 'operator_joinexpandable':
        case 'json_assign':
        case 'json_array_expandable': {
            if (Object.keys(block.fields).includes('EXPANDABLE')) {
                // It's a new expandable block; stop transforming proccess.
                return;
            }
            const inputCount = parseInt(block.mutation.inputcount, 10);
            delete block.mutation;
            block.fields.EXPANDABLE = {
                name: 'EXPANDABLE',
                value: inputCount,
                id: null
            };
            break;
        }
        }
    }
};

module.exports = {
    fixSporkCompatibility,
    transformExpandableBlocks
};

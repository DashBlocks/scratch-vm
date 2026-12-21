const BlockType = require('../../extension-support/block-type');
const BlockShape = require('../../extension-support/tw-block-shape');
const ArgumentType = require('../../extension-support/argument-type');
const Cast = require('../../util/cast');
const ExpandableBlocksUtil = require('../../util/expandable-blocks-util');
const NormalObject = require('../../data-types/dash-normal-object');

const EXT_ID = 'coreExample';
/* eslint-disable-next-line max-len */
const ROTATE_CLOCKWISE_ICON = 'data:image/svg+xml,%3Csvg id="rotate-counter-clockwise" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24"%3E%3Cdefs%3E%3Cstyle%3E.cls-1%7Bfill:%233d79cc;%7D.cls-2%7Bfill:%23fff;%7D%3C/style%3E%3C/defs%3E%3Ctitle%3Erotate-counter-clockwise%3C/title%3E%3Cpath class="cls-1" d="M22.68,12.2a1.6,1.6,0,0,1-1.27.63H13.72a1.59,1.59,0,0,1-1.16-2.58l1.12-1.41a4.82,4.82,0,0,0-3.14-.77,4.31,4.31,0,0,0-2,.8,4.25,4.25,0,0,0-1.34,1.73,5.06,5.06,0,0,0,.54,4.62A5.58,5.58,0,0,0,12,17.74h0a2.26,2.26,0,0,1-.16,4.52A10.25,10.25,0,0,1,3.74,18,10.14,10.14,0,0,1,2.25,8.78,9.7,9.7,0,0,1,5.08,4.64,9.92,9.92,0,0,1,9.66,2.5a10.66,10.66,0,0,1,7.72,1.68l1.08-1.35a1.57,1.57,0,0,1,1.24-.6,1.6,1.6,0,0,1,1.54,1.21l1.7,7.37A1.57,1.57,0,0,1,22.68,12.2Z"/%3E%3Cpath class="cls-2" d="M21.38,11.83H13.77a.59.59,0,0,1-.43-1l1.75-2.19a5.9,5.9,0,0,0-4.7-1.58,5.07,5.07,0,0,0-4.11,3.17A6,6,0,0,0,7,15.77a6.51,6.51,0,0,0,5,2.92,1.31,1.31,0,0,1-.08,2.62,9.3,9.3,0,0,1-7.35-3.82A9.16,9.16,0,0,1,3.17,9.12,8.51,8.51,0,0,1,5.71,5.4,8.76,8.76,0,0,1,9.82,3.48a9.71,9.71,0,0,1,7.75,2.07l1.67-2.1a.59.59,0,0,1,1,.21L22,11.08A.59.59,0,0,1,21.38,11.83Z"/%3E%3C/svg%3E';
// let ScratchBlocks;

class ExampleDataType {
    customId = `${EXT_ID}_datatype`;

    constructor (value = 0) {
        this.value = Cast.toNumber(value);
        this.value2 = Math.random();
    }

    toMonitorContent () {
        const el = document.createElement('span');
        el.textContent = this.value;
        el.style.color = '#abffab';
        return el;
    }

    toReporterContent () {
        const el = document.createElement('span');
        el.textContent = `${this.value} (${this.value2})`;
        el.style.color = '#0088ff';
        return el;
    }

    toReporterJSONItem () {
        const el = document.createElement('span');
        el.textContent = this.value;
        el.style.color = '#0088ff';
        return el;
    }

    toListItem () {
        const el = document.createElement('span');
        el.textContent = this.value;
        el.style.color = '#abffab';
        return el;
    }

    toListEditor () {
        return `${this.value} (${this.value2})`;
    }

    get sum () {
        return this.value + this.value2;
    }
}

/**
 * An example core block implemented using the extension spec.
 * This is not loaded as part of the core blocks in the VM but it is provided
 * and used as part of tests.
 */
class DashCoreExample {
    constructor (runtime) {
        /**
         * The runtime instantiating this block package.
         * @type {Runtime}
         */
        this.runtime = runtime;

        this.runtime.registerSerializer(
            `${EXT_ID}_datatype`,
            value => [value.value, value.value2],
            value => {
                const result = new ExampleDataType(value[0]);
                result.value2 = Cast.toNumber(value[1]);
                return result;
            }
        );
    }

    /**
     * @returns {object} metadata for this extension and its blocks.
     */
    getInfo () {
        return {
            id: EXT_ID,
            // This example extension name is intentionally not translated.
            name: 'Dash Core Example',
            blocks: [
                {
                    blockType: BlockType.XML,
                    xml: "<sep gap='6'/><label text='Warning: Don&apos;t use these blocks'/>" +
                        "<sep gap='-12'/><label text='in real projects!'/><sep gap='24'/>"
                },
                {
                    func: 'MAKE_A_VARIABLE',
                    blockType: BlockType.BUTTON,
                    text: 'Make a Variable (example)'
                },
                {
                    // Don't remove this block!
                    opcode: 'exEscSymbol',
                    blockType: BlockType.REPORTER,
                    text: 'ESC symbol (\\x1B)'
                },
                '---',
                {
                    opcode: 'exampleOpcode',
                    blockType: BlockType.REPORTER,
                    text: 'stage name'
                },
                {
                    opcode: 'exampleWithInlineImage',
                    blockType: BlockType.COMMAND,
                    text: 'block with image [CLOCKWISE] inline',
                    arguments: {
                        CLOCKWISE: {
                            type: ArgumentType.IMAGE,
                            dataURI: ROTATE_CLOCKWISE_ICON
                        }
                    }
                },
                {
                    opcode: 'exWithCompiledPrimitive',
                    blockType: BlockType.REPORTER,
                    text: 'block with compiled primitive'
                },
                {
                    opcode: 'exDualBlock',
                    blockType: BlockType.OBJECT,
                    dualBlock: true,
                    text: 'move [STEPS] steps and return position',
                    arguments: {
                        STEPS: {
                            type: ArgumentType.NUMBER,
                            defaultValue: 10
                        }
                    }
                },
                {
                    opcode: 'exJoinExpandable',
                    blockType: BlockType.REPORTER,
                    text: 'example expandable join [EXPANDABLE]',
                    arguments: {
                        EXPANDABLE: {
                            type: ArgumentType.EXPANDABLE,
                            defaultValue: 2
                        }
                    },
                    hideFromPalette: true,
                    afterJsonInit: function (block, ScratchBlocks) {
                        block.possibleStrings = [
                            'script ', 'block ', 'comment ', 'sprite ', 'costume ',
                            'backdrop ', 'sound ', 'font ', 'extension '
                        ];

                        block.expandableCallback = function (field, oldValue, newValue, createShadows) {
                            if (oldValue < newValue) {
                                for (let i = oldValue; i < newValue; i++) {
                                    var type = createShadows ? 'text' : null;
                                    ScratchBlocks.scratchBlocksUtils.newBlockParam(
                                        this, 'INPUT' + (i + 1), type,
                                        ['TEXT', this.possibleStrings[i] || '...'],
                                        (input) => input.setAlign(ScratchBlocks.ALIGN_RIGHT)
                                    );
                              }
                            } else {
                                for (let i = newValue; i < oldValue; i++) {
                                    this.removeInput('INPUT' + (i + 1));
                                }
                            }
                        
                            this.initSvg();
                            if (this.rendered) this.render();
                        };
                    }
                },
                {
                    blockType: BlockType.XML,
                    xml: `
                    <block type="coreExample_exJoinExpandable">
                        <field name="EXPANDABLE">2</field>
                        <value name="INPUT1">
                            <shadow type="text">
                                <field name="TEXT">script </field>
                            </shadow>
                        </value>
                        <value name="INPUT2">
                            <shadow type="text">
                                <field name="TEXT">block </field>
                            </shadow>
                        </value>
                    </block>
                    `
                },
                '---',
                {
                    opcode: 'exCustomDataType',
                    blockType: BlockType.REPORTER,
                    text: 'ExampleDataType with number [NUMBER]',
                    arguments: {
                        NUMBER: {
                            type: ArgumentType.NUMBER,
                            defaultValue: 1
                        }
                    }
                },
                {
                    opcode: 'exCustomDataTypeGetter',
                    blockType: BlockType.REPORTER,
                    text: 'sum in ExampleDataType [EXDATATYPE]'
                },
                '---',
                {
                    opcode: 'exOctagonalShape',
                    blockType: BlockType.REPORTER,
                    blockShape: BlockShape.OCTAGONAL,
                    text: 'OCTAGONAL shape [INPUT]',
                    arguments: {
                        INPUT: {
                            shape: BlockShape.OCTAGONAL
                        }
                    }
                },
                {
                    opcode: 'exScrappedShape',
                    blockType: BlockType.REPORTER,
                    blockShape: BlockShape.SCRAPPED,
                    text: 'SCRAPPED shape [INPUT]',
                    arguments: {
                        INPUT: {
                            shape: BlockShape.SCRAPPED
                        }
                    }
                },
                '---',
                {
                    blockType: BlockType.XML,
                    xml: '<block type="control_try_catch"/>'
                },
                {
                    blockType: BlockType.XML,
                    xml: `
                    <block type="control_throw">
                        <value name="VALUE">
                            <shadow type="text">
                                <field name="TEXT">evil error</field>
                            </shadow>
                        </value>
                    </block>
                    `
                }
            ]
        };
    }

    /**
     * @returns {object} metadata for compiler.
     */
    getCompileInfo ({IntermediateStackBlock, IntermediateInput, StackOpcode, InputType}) {
        const opcodes = {
            EX_WITH_COMPILED_PRIMITIVE: `${EXT_ID}.exWithCompiledPrimitive`
        };
        return {
            ir: {
                reporter: (gen, block) => {
                    switch (block.opcode) {
                        case `${EXT_ID}_exWithCompiledPrimitive`:
                            return new IntermediateInput(opcodes.EX_WITH_COMPILED_PRIMITIVE, InputType.STRING);
                        case `${EXT_ID}_exEscSymbol`:
                            return gen.createConstantInput('\x1B');
                    }
                },
                command: (_, block) => {
                    switch (block.opcode) {
                        case `${EXT_ID}_exWithCompiledPrimitive`:
                            return new IntermediateStackBlock(StackOpcode.NOP);
                    }
                }
            },
            js: {
                reporter: (_, block) => {
                    switch (block.opcode) {
                        case opcodes.EX_WITH_COMPILED_PRIMITIVE:
                            return '"I\'m compiled!"';
                    }
                }
            }
        };
    }

    // Don't remove this block!
    exEscSymbol () {
        return '\x1B';
    }
    
    exampleOpcode () {
        const stage = this.runtime.getTargetForStage();
        return stage ? stage.getName() : 'no stage yet';
    }

    exampleWithInlineImage () {
        return;
    }

    exWithCompiledPrimitive () {
        return "I'm interpreted... :/";
    }

    exDualBlock (args, util) {
        this.runtime.ext_scratch3_motion.moveSteps(args, util);
        return new NormalObject()
            .set('x', this.runtime.ext_scratch3_motion.getX(null, util))
            .set('y', this.runtime.ext_scratch3_motion.getY(null, util));
    }

    exJoinExpandable (args) {
        return ExpandableBlocksUtil.getArgsStartedWith(args, 'INPUT')
            .map(value => Cast.toString(value))
            .join('');
    }

    exCustomDataType (args) {
        return new ExampleDataType(args.NUMBER);
    }

    exCustomDataTypeGetter (args) {
        if (!(args.EXDATATYPE instanceof ExampleDataType)) return 0;
        return args.EXDATATYPE.sum;
    }

    exOctagonalShape (args) {
        return args.INPUT ?? '';
    }

    exScrappedShape (args) {
        return args.INPUT ?? '';
    }
}

module.exports = DashCoreExample;

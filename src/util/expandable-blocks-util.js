class ExpandableBlocksUtil {
    static getArgsStartedWith (args, argNameStart) {
        if (!(
            typeof args === 'object' &&
            args instanceof Object &&
            !Array.isArray(args)
        )) return [];
        return Object.entries(args)
            .filter(([argName]) => argName.startsWith(argNameStart))
            .sort(([argName1], [argName2]) =>
                parseInt(argName1.substring(argNameStart.length), 10) - parseInt(argName2.substring(argNameStart.length), 10))
            .map(([_, value]) => value);
    }
}

module.exports = ExpandableBlocksUtil;

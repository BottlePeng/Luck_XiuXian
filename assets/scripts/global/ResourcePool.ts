import { _decorator, Prefab, Node, instantiate, NodePool, Vec3 } from "cc";

const { ccclass, property } = _decorator;

@ccclass("ResourcePool")
export class ResourcePool {
    // 预制体资源池对象，用于存储所有已加载的预制体资源
    private prefab_pool: any = {}

    // 静态实例变量，用于实现单例模式
    static rp: ResourcePool;

    /**
     * 获取资源池单例实例
     * 确保整个应用程序中只有一个资源池实例
     */
    static get instance() {
        // 如果实例不存在，则创建新实例
        if (!this.rp) {
            this.rp = new ResourcePool();
            // 将实例挂载到window对象，方便调试访问
            window["rp"] = this.rp;
        }

        return this.rp;
    }

    /*
     * 存储预制体到资源池
     * name 预制体的唯一标识名称
     * prefab 预制体资源对象
     */
    public set_prefab(name: string, prefab: Prefab): void {
        this.prefab_pool[name] = prefab;
    }

    /*
     * 从资源池获取预制体
     * @param name 预制体的唯一标识名称
     * @returns 对应的预制体资源，如果不存在则返回undefined
     */
    public get_prefab(name: string): Prefab {
        return this.prefab_pool[name];
    }

    /*
     * 获取所有包含UnitAction组件的预制体
     * 用于筛选特定类型的游戏单位预制体
     * @returns 包含UnitAction组件的预制体数组
     */
    public get_prefabs_for_unit(): Prefab[] {
        let arr: Prefab[] = [];

        // 遍历资源池中的所有预制体
        for (let key in this.prefab_pool) {
            let value = this.prefab_pool[key];
            arr.push(value);
        }
        return arr;
    }
}
